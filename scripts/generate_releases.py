#!/usr/bin/env python3
"""Generate data/releases.json from configured GitHub Releases archives."""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import tempfile
from pathlib import Path
from typing import Callable, Iterable, Optional
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, parse_qsl, quote, unquote, urlsplit
from urllib.request import Request, urlopen


SCHEMA_VERSION = 1
PER_PAGE = 100
HEX_SHA256 = re.compile(r"^[0-9a-fA-F]{64}$")
REPOSITORY = re.compile(r"^[^/\s]+/[^/\s]+$")
VERSION_IN_FILE = re.compile(r"(?<![0-9])(?:v)?(\d+(?:\.\d+){1,3})(?![0-9])", re.IGNORECASE)


class SyncError(Exception):
    """Raised for an incomplete or unsafe synchronization."""


def format_file_size(size_bytes: int) -> str:
    if size_bytes >= 1024 ** 3:
        return f"{size_bytes / (1024 ** 3):.2f} GB"
    return f"{size_bytes / (1024 ** 2):.1f} MB"


def get_extension(file_name: str) -> str:
    lower = file_name.lower()
    if lower.endswith(".tar.gz"):
        return "tar.gz"
    if lower.endswith(".tar.xz"):
        return "tar.xz"
    dot = lower.rfind(".")
    return lower[dot + 1:] if dot >= 0 else ""


def extract_platform_version(file_name: str) -> Optional[str]:
    matches = VERSION_IN_FILE.findall(file_name)
    unique = []
    for match in matches:
        if match not in unique:
            unique.append(match)
    return unique[0] if len(unique) == 1 else None


def normalize_sha256(asset: dict) -> Optional[str]:
    digest = asset.get("digest")
    if not isinstance(digest, str):
        return None
    value = digest.strip()
    if value.lower().startswith("sha256:"):
        value = value.split(":", 1)[1]
    if HEX_SHA256.fullmatch(value):
        return value.lower()
    return None


def validate_download_url(download_url: str, repository: str, tag: str, file_name: str) -> None:
    try:
        parsed = urlsplit(download_url)
    except ValueError as exc:
        raise SyncError(f"GitHub asset {file_name!r} has invalid download URL") from exc
    if (
        parsed.scheme != "https"
        or parsed.hostname != "github.com"
        or parsed.username is not None
        or parsed.password is not None
        or parsed.port is not None
        or parsed.query
        or parsed.fragment
    ):
        raise SyncError(
            f"GitHub asset {file_name!r} has an untrusted download URL: {download_url}"
        )

    expected_prefix = f"/{repository}/releases/download/"
    path = unquote(parsed.path)
    if not path.startswith(expected_prefix):
        raise SyncError(
            f"GitHub asset {file_name!r} download URL does not match repository {repository}"
        )
    remainder = path[len(expected_prefix):]
    parts = remainder.split("/", 1)
    if len(parts) != 2:
        raise SyncError(
            f"GitHub asset {file_name!r} download URL does not match release {tag}"
        )
    url_tag, url_file_name = parts
    if url_tag != tag:
        raise SyncError(
            f"GitHub asset {file_name!r} download URL does not match release {tag}"
        )
    if url_file_name != file_name or "/" in url_file_name:
        raise SyncError(
            f"GitHub asset {file_name!r} download URL has an unexpected asset path"
        )


def classify_asset(
    asset: dict,
    repository: Optional[str] = None,
    tag: Optional[str] = None,
) -> dict:
    file_name = asset.get("name")
    download_url = asset.get("browser_download_url")
    size_bytes = asset.get("size")

    if not isinstance(file_name, str) or not file_name.strip():
        raise SyncError("GitHub asset has no valid name")
    if not isinstance(download_url, str) or not download_url.startswith("https://"):
        raise SyncError(f"GitHub asset {file_name!r} has no valid download URL")
    if not isinstance(size_bytes, int) or isinstance(size_bytes, bool) or size_bytes < 0:
        raise SyncError(f"GitHub asset {file_name!r} has no valid size")
    if repository is not None and tag is not None:
        validate_download_url(download_url, repository, tag, file_name)

    file_name = file_name.strip()
    extension = get_extension(file_name)
    platform = (
        "android"
        if extension == "apk"
        else "windows"
        if extension == "exe"
        else "linux"
        if extension in ("appimage", "deb", "rpm")
        else None
    )

    sha256 = normalize_sha256(asset)
    return {
        "platform": platform,
        "format": extension or "file",
        "fileName": file_name,
        "downloadUrl": download_url,
        "sizeBytes": size_bytes,
        "fileSize": format_file_size(size_bytes),
        "sha256": sha256,
    }


def parse_link_header(link_header: Optional[str]) -> dict:
    links = {}
    if not link_header:
        return links
    for part in link_header.split(","):
        sections = [section.strip() for section in part.split(";")]
        if not sections:
            continue
        url_match = re.match(r"<([^>]+)>", sections[0])
        if not url_match:
            continue
        for section in sections[1:]:
            relation_match = re.match(r'rel="([^"]+)"', section)
            if relation_match:
                for relation in relation_match.group(1).split():
                    links[relation] = url_match.group(1)
    return links


def validate_api_base(api_base: str) -> tuple[str, str, str]:
    try:
        parsed = urlsplit(api_base)
    except ValueError as exc:
        raise SyncError("GitHub API base URL is invalid") from exc
    hostname = parsed.hostname
    if (
        parsed.scheme != "https"
        or hostname != "api.github.com"
        or parsed.username is not None
        or parsed.password is not None
        or parsed.port is not None
        or parsed.query
        or parsed.fragment
    ):
        raise SyncError(
            f"GitHub API base URL is untrusted or invalid: {api_base}"
        )
    base_path = parsed.path.rstrip("/")
    return parsed.scheme, parsed.netloc, base_path


def validate_pagination_url(url: str, api_base: str, repository: str) -> None:
    _, api_netloc, base_path = validate_api_base(api_base)
    try:
        parsed = urlsplit(url)
    except ValueError as exc:
        raise SyncError("Pagination returned an invalid URL") from exc
    expected_path = f"{base_path}/repos/{repository}/releases"
    if (
        parsed.scheme != "https"
        or parsed.netloc != api_netloc
        or parsed.hostname != "api.github.com"
        or parsed.username is not None
        or parsed.password is not None
        or parsed.port is not None
        or parsed.fragment
        or parsed.path != expected_path
    ):
        raise SyncError(
            f"Pagination URL is untrusted or invalid: {url}"
        )
    query = parse_qs(parsed.query, keep_blank_values=True)
    if set(query) - {"per_page", "page"}:
        raise SyncError(
            f"Pagination URL contains unexpected parameters: {url}"
        )
    pairs = parse_qsl(parsed.query, keep_blank_values=True)
    for parameter in ("page", "per_page"):
        values = [value for key, value in pairs if key == parameter]
        if len(values) > 1:
            raise SyncError(
                f"Pagination URL contains a duplicate {parameter} parameter: {url}"
            )

    page_values = [value for key, value in pairs if key == "page"]
    if page_values:
        page = page_values[0]
        if not page.isdigit() or int(page) < 1:
            raise SyncError(
                f"Pagination URL contains an invalid page value: {url}"
            )

    per_page_values = [value for key, value in pairs if key == "per_page"]
    if per_page_values:
        per_page = per_page_values[0]
        if not per_page.isdigit() or not 1 <= int(per_page) <= PER_PAGE:
            raise SyncError(
                f"Pagination URL contains an invalid per_page value: {url}"
            )


def github_json(url: str, token: Optional[str] = None) -> tuple[object, Optional[str]]:
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Madar-Release-Archive",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = Request(url, headers=headers, method="GET")
    try:
        with urlopen(request, timeout=30) as response:
            status = getattr(response, "status", 200)
            if status != 200:
                raise SyncError(f"GitHub API returned HTTP {status}")
            raw = response.read()
            link_header = response.headers.get("Link")
    except HTTPError as exc:
        raise SyncError(f"GitHub API returned HTTP {exc.code}") from exc
    except URLError as exc:
        raise SyncError(f"GitHub API network failure: {exc.reason}") from exc
    except TimeoutError as exc:
        raise SyncError("GitHub API request timed out") from exc

    try:
        payload = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise SyncError("GitHub API returned invalid JSON") from exc
    return payload, link_header


def fetch_all_releases(
    repository: str,
    api_base: str,
    token: Optional[str],
    fetch_json: Callable[[str, Optional[str]], tuple[object, Optional[str]]] = github_json,
) -> list[dict]:
    validate_api_base(api_base)
    base = api_base.rstrip("/") + f"/repos/{repository}/releases"
    url = f"{base}?per_page={PER_PAGE}&page=1"
    validate_pagination_url(url, api_base, repository)
    seen_urls = set()
    seen_pages = set()
    all_releases = []
    page_number = 1

    while url:
        if url in seen_urls:
            raise SyncError("Pagination contains a repeated URL")
        seen_urls.add(url)
        if page_number in seen_pages:
            raise SyncError("Pagination contains a repeated page")
        seen_pages.add(page_number)

        payload, link_header = fetch_json(url, token)
        if not isinstance(payload, list):
            raise SyncError("GitHub Releases API response is not a JSON array")

        all_releases.extend(payload)
        links = parse_link_header(link_header)
        next_url = links.get("next")
        if next_url:
            validate_pagination_url(next_url, api_base, repository)
            page_number += 1
            url = next_url
            continue

        # GitHub should provide rel="next". A full page with no Link can still
        # be incomplete, so verify the following page is empty.
        if len(payload) == PER_PAGE:
            next_page = f"{base}?per_page={PER_PAGE}&page={page_number + 1}"
            validate_pagination_url(next_page, api_base, repository)
            payload2, _ = fetch_json(next_page, token)
            if not isinstance(payload2, list):
                raise SyncError("Pagination verification response is not a JSON array")
            if payload2:
                raise SyncError("Pagination appears incomplete because a full-page Link is missing")
        break

    ids = set()
    tags = set()
    for release in all_releases:
        if not isinstance(release, dict):
            raise SyncError("GitHub API release entry is not an object")
        release_id = release.get("id")
        tag = release.get("tag_name")
        if isinstance(release_id, int):
            if release_id in ids:
                raise SyncError(f"Duplicate GitHub release id: {release_id}")
            ids.add(release_id)
        if isinstance(tag, str):
            if tag in tags:
                raise SyncError(f"Duplicate GitHub release tag: {tag}")
            tags.add(tag)

    return all_releases


def old_release_by_tag(releases: Iterable[dict], tag: str) -> Optional[dict]:
    for release in releases:
        if isinstance(release, dict) and release.get("tag") == tag:
            return release
    return None


def old_asset_by_name(assets: Iterable[dict], file_name: str) -> Optional[dict]:
    for asset in assets:
        if isinstance(asset, dict) and asset.get("fileName") == file_name:
            return asset
    return None


def merge_asset(old_asset: Optional[dict], live_asset: dict) -> dict:
    result = dict(live_asset)
    if old_asset:
        if result.get("sha256") is None:
            old_sha = old_asset.get("sha256")
            if isinstance(old_sha, str) and HEX_SHA256.fullmatch(old_sha):
                result["sha256"] = old_sha
        if not result.get("format"):
            result["format"] = old_asset.get("format")
    return result


def merge_release(
    old_release: Optional[dict],
    live_release: dict,
    repository: Optional[str] = None,
) -> dict:
    tag = live_release.get("tag_name")
    if not isinstance(tag, str) or not tag:
        raise SyncError("Release has no valid tag")

    old_assets = old_release.get("assets", []) if isinstance(old_release, dict) else []
    if not isinstance(old_assets, list):
        old_assets = []

    live_assets_raw = live_release.get("assets")
    if live_assets_raw is None:
        live_assets_raw = []
    if not isinstance(live_assets_raw, list):
        raise SyncError(f"Release {live_release.get('tag_name')!r} has invalid assets")

    live_assets = []
    asset_names = set()
    for raw_asset in live_assets_raw:
        if not isinstance(raw_asset, dict):
            raise SyncError(f"Release {live_release.get('tag_name')!r} contains invalid asset data")
        file_name = raw_asset.get("name")
        if not isinstance(file_name, str) or not file_name.strip():
            raise SyncError(f"Release {live_release.get('tag_name')!r} contains an asset without a name")
        if file_name in asset_names:
            raise SyncError(f"Release {live_release.get('tag_name')!r} has duplicate asset {file_name!r}")
        asset_names.add(file_name)
        live_asset = classify_asset(
            raw_asset,
            repository=repository,
            tag=tag,
        )
        live_assets.append(merge_asset(old_asset_by_name(old_assets, file_name), live_asset))

    # No live assets: preserve every matching old asset.
    if not live_assets_raw:
        live_assets = [dict(asset) for asset in old_assets if isinstance(asset, dict)]

    merged_names = {asset["fileName"] for asset in live_assets if isinstance(asset, dict)}
    for old_asset in old_assets:
        if not isinstance(old_asset, dict):
            continue
        file_name = old_asset.get("fileName")
        if isinstance(file_name, str) and file_name not in merged_names:
            live_assets.append(dict(old_asset))

    live_assets.sort(key=lambda asset: (
        {"android": 0, "windows": 1, "linux": 2}.get(asset.get("platform"), 3),
        str(asset.get("fileName", "")).lower(),
    ))

    platform_versions = {}
    if old_release and isinstance(old_release.get("platformVersions"), dict):
        platform_versions.update(old_release["platformVersions"])
    for asset in live_assets:
        platform = asset.get("platform")
        if platform in ("android", "windows", "linux"):
            if platform not in platform_versions:
                version = extract_platform_version(asset["fileName"])
                if version:
                    platform_versions[platform] = version

    published_at = live_release.get("published_at")
    if not isinstance(published_at, str) or not published_at:
        raise SyncError(f"Release {live_release.get('tag_name')!r} has no published_at")
    try:
        release_date = published_at[:10]
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", release_date):
            raise ValueError
    except ValueError as exc:
        raise SyncError(f"Release {live_release.get('tag_name')!r} has invalid published_at") from exc

    name = live_release.get("name")
    if not isinstance(tag, str) or not tag:
        raise SyncError("Release has no valid tag")
    if not isinstance(name, str) or not name:
        name = tag

    return {
        "tag": tag,
        "name": name,
        "publishedAt": published_at,
        "releaseDate": release_date,
        "platformVersions": platform_versions,
        "assets": live_assets,
    }


def validate_archive(payload: object) -> None:
    if not isinstance(payload, dict):
        raise SyncError("Archive root must be an object")
    if payload.get("schemaVersion") != SCHEMA_VERSION:
        raise SyncError("Unsupported archive schemaVersion")
    apps = payload.get("apps")
    if not isinstance(apps, list):
        raise SyncError("Archive apps must be an array")

    ids = set()
    for app in apps:
        if not isinstance(app, dict):
            raise SyncError("Archive app must be an object")
        app_id = app.get("id")
        if not isinstance(app_id, str) or not app_id:
            raise SyncError("Archive app has no valid id")
        if app_id in ids:
            raise SyncError(f"Duplicate archive app id: {app_id}")
        ids.add(app_id)
        for field in ("repository", "tagPrefix", "releases"):
            if field not in app:
                raise SyncError(f"Archive app {app_id!r} is missing {field}")
        if not isinstance(app["releases"], list):
            raise SyncError(f"Archive app {app_id!r} releases must be an array")
        if not REPOSITORY.fullmatch(app["repository"]):
            raise SyncError(f"Archive app {app_id!r} has invalid repository")

        tags = set()
        for release in app["releases"]:
            if not isinstance(release, dict):
                raise SyncError(f"Archive app {app_id!r} has invalid release")
            tag = release.get("tag")
            if not isinstance(tag, str) or not tag or tag in tags:
                raise SyncError(f"Archive app {app_id!r} has duplicate or invalid tag")
            tags.add(tag)
            if not isinstance(release.get("assets"), list):
                raise SyncError(f"Release {tag!r} assets must be an array")
            if not isinstance(release.get("platformVersions"), dict):
                raise SyncError(f"Release {tag!r} platformVersions must be an object")

            names = set()
            for asset in release["assets"]:
                if not isinstance(asset, dict):
                    raise SyncError(f"Release {tag!r} has invalid asset")
                file_name = asset.get("fileName")
                if not isinstance(file_name, str) or not file_name:
                    raise SyncError(f"Release {tag!r} has asset without fileName")
                if file_name in names:
                    raise SyncError(f"Release {tag!r} has duplicate asset {file_name!r}")
                names.add(file_name)
                if not isinstance(asset.get("downloadUrl"), str):
                    raise SyncError(f"Asset {file_name!r} has invalid downloadUrl")
                validate_download_url(
                    asset["downloadUrl"],
                    app["repository"],
                    tag,
                    file_name,
                )
                size_bytes = asset.get("sizeBytes")
                if not isinstance(size_bytes, int) or isinstance(size_bytes, bool) or size_bytes < 0:
                    raise SyncError(f"Asset {file_name!r} has invalid sizeBytes")
                if asset.get("platform") not in (None, "android", "windows", "linux"):
                    raise SyncError(f"Asset {file_name!r} has invalid platform")
                sha256 = asset.get("sha256")
                if sha256 is not None and (not isinstance(sha256, str) or not HEX_SHA256.fullmatch(sha256)):
                    raise SyncError(f"Asset {file_name!r} has invalid sha256")


def read_json(path: Path, allow_missing: bool = False) -> object:
    if not path.exists():
        if allow_missing:
            return None
        raise SyncError(f"Required file is missing: {path}")
    try:
        with path.open("r", encoding="utf-8") as handle:
            return json.load(handle)
    except json.JSONDecodeError as exc:
        raise SyncError(f"Invalid JSON in {path}: {exc}") from exc


def canonical_json(payload: object) -> str:
    return json.dumps(payload, ensure_ascii=False, sort_keys=True, indent=2) + "\n"


def generate_archive(
    apps_payload: object,
    old_archive: object,
    api_base: str = "https://api.github.com",
    token: Optional[str] = None,
    fetch_json: Callable[[str, Optional[str]], tuple[object, Optional[str]]] = github_json,
) -> dict:
    if not isinstance(apps_payload, dict) or not isinstance(apps_payload.get("apps"), list):
        raise SyncError("apps.json must contain an apps array")

    if old_archive is None:
        old_archive = {"schemaVersion": SCHEMA_VERSION, "apps": []}
    validate_archive(old_archive)

    old_apps = {app["id"]: app for app in old_archive["apps"]}
    output_apps = []

    for app in apps_payload["apps"]:
        if not isinstance(app, dict):
            raise SyncError("apps.json contains an invalid app entry")
        release_archive = app.get("releaseArchive")
        if release_archive is None:
            continue
        if not isinstance(release_archive, dict):
            raise SyncError(f"App {app.get('id')!r} has invalid releaseArchive")

        app_id = app.get("id")
        repository = release_archive.get("repository")
        tag_prefix = release_archive.get("tagPrefix")
        current_tag = release_archive.get("currentReleaseTag")
        if not isinstance(app_id, str) or not app_id:
            raise SyncError("apps.json contains an app without a valid id")
        if not isinstance(repository, str) or not REPOSITORY.fullmatch(repository):
            raise SyncError(f"App {app_id!r} has invalid release repository")
        if not isinstance(tag_prefix, str) or not tag_prefix:
            raise SyncError(f"App {app_id!r} has invalid tagPrefix")
        if not isinstance(current_tag, str) or not current_tag:
            raise SyncError(f"App {app_id!r} has invalid currentReleaseTag")

        old_app = old_apps.get(app_id)
        if isinstance(old_app, dict):
            old_repository = old_app.get("repository")
            if old_repository != repository:
                raise SyncError(
                    f"App {app_id!r} old archive repository mismatch: "
                    f"expected {repository!r}, found {old_repository!r}"
                )
            old_tag_prefix = old_app.get("tagPrefix")
            if old_tag_prefix != tag_prefix:
                raise SyncError(
                    f"App {app_id!r} old archive tagPrefix mismatch: "
                    f"expected {tag_prefix!r}, found {old_tag_prefix!r}"
                )

        live_releases = fetch_all_releases(repository, api_base, token, fetch_json)
        old_releases = old_app.get("releases", []) if isinstance(old_app, dict) else []
        if not isinstance(old_releases, list):
            old_releases = []

        current_release_found = False
        for live_release in live_releases:
            if not isinstance(live_release, dict):
                continue
            if live_release.get("draft") is True or live_release.get("prerelease") is True:
                continue
            if live_release.get("tag_name") == current_tag:
                if not current_tag.startswith(tag_prefix):
                    break
                current_release_found = True
                break
        if not current_release_found:
            raise SyncError(
                f"App {app_id!r} currentReleaseTag {current_tag!r} "
                "was not found in the GitHub releases response"
            )

        output_releases = []
        for old_release in old_releases:
            if isinstance(old_release, dict):
                output_releases.append(dict(old_release))

        live_tags = set()
        for live_release in live_releases:
            if not isinstance(live_release, dict):
                raise SyncError(f"App {app_id!r} contains invalid live release data")
            tag = live_release.get("tag_name")
            if not isinstance(tag, str):
                raise SyncError(f"App {app_id!r} contains release without tag_name")
            if live_release.get("draft") is True:
                continue
            if live_release.get("prerelease") is True:
                continue
            if tag == current_tag:
                continue
            if not tag.startswith(tag_prefix):
                continue
            if tag in live_tags:
                raise SyncError(f"App {app_id!r} has duplicate live tag {tag!r}")
            live_tags.add(tag)

            old_release = old_release_by_tag(output_releases, tag)
            merged = merge_release(old_release, live_release, repository)
            existing_index = next(
                (index for index, release in enumerate(output_releases)
                 if isinstance(release, dict) and release.get("tag") == tag),
                None,
            )
            if existing_index is None:
                output_releases.append(merged)
            else:
                output_releases[existing_index] = merged

        output_releases.sort(
            key=lambda release: (
                str(release.get("publishedAt", "")),
                str(release.get("tag", "")),
            ),
            reverse=True,
        )
        output_apps.append({
            "id": app_id,
            "repository": repository,
            "tagPrefix": tag_prefix,
            "releases": output_releases,
        })

    archive = {
        "schemaVersion": SCHEMA_VERSION,
        "apps": output_apps,
    }
    validate_archive(archive)
    return archive


def atomic_write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(text)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temp_name, path)
    except Exception:
        try:
            os.unlink(temp_name)
        except FileNotFoundError:
            pass
        raise


def parse_args(argv: Optional[list[str]] = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate Madar's previous-releases archive")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", help="Print the generated JSON without writing")
    mode.add_argument("--write", action="store_true", help="Atomically write data/releases.json when changed")
    parser.add_argument("--output", default="data/releases.json", help="Output path (default: data/releases.json)")
    parser.add_argument("--apps", default="data/apps.json", help="Apps catalog path")
    parser.add_argument("--api-base", default=os.environ.get("GITHUB_API_URL", "https://api.github.com"))
    return parser.parse_args(argv)


def main(
    argv: Optional[list[str]] = None,
    fetch_json: Callable[[str, Optional[str]], tuple[object, Optional[str]]] = github_json,
) -> int:
    args = parse_args(argv)
    root = Path.cwd()
    apps_path = (root / args.apps).resolve()
    output_path = (root / args.output).resolve()

    try:
        apps_payload = read_json(apps_path)
        old_archive = read_json(output_path, allow_missing=True)
        token = os.environ.get("GITHUB_TOKEN")
        archive = generate_archive(
            apps_payload,
            old_archive,
            api_base=args.api_base,
            token=token,
            fetch_json=fetch_json,
        )
        text = canonical_json(archive)

        if args.write:
            if output_path.exists():
                old_payload = read_json(output_path)
                validate_archive(old_payload)
                if canonical_json(old_payload) == text:
                    print("No change: data/releases.json is already current.")
                    return 0
            atomic_write(output_path, text)
            print(f"Wrote {output_path}")
        else:
            print(text, end="")
        return 0
    except SyncError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1
    except (OSError, UnicodeDecodeError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
