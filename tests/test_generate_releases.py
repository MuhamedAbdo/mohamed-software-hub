import hashlib
import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock


REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT))

from scripts import generate_releases as gr


class GenerateReleasesTests(unittest.TestCase):
    def setUp(self):
        self.repo = "owner/repo"
        self.prefix = "app-v"
        self.current_tag = "app-v1.0.0"

    def app_payload(self, app_id="app", repository=None, prefix=None, current_tag=None):
        return {
            "apps": [{
                "id": app_id,
                "releaseArchive": {
                    "repository": repository or self.repo,
                    "tagPrefix": prefix or self.prefix,
                    "currentReleaseTag": current_tag or self.current_tag,
                },
            }]
        }

    def live_release(self, tag=None, assets=None, draft=False, prerelease=False):
        return {
            "id": 123,
            "tag_name": tag or self.current_tag,
            "name": "Release",
            "draft": draft,
            "prerelease": prerelease,
            "published_at": "2027-01-01T12:00:00Z",
            "assets": assets if assets is not None else [],
        }

    def old_archive(self, app_id="app", repository=None, prefix=None, releases=None):
        return {
            "schemaVersion": 1,
            "apps": [{
                "id": app_id,
                "repository": repository or self.repo,
                "tagPrefix": prefix or self.prefix,
                "releases": releases or [],
            }],
        }

    def test_pagination_rejects_external_domain(self):
        def fetch(url, token):
            if url.endswith("page=1"):
                return [self.live_release()], '<evil.example/releases?x=1>; rel="next"'
            return [], None

        with self.assertRaisesRegex(gr.SyncError, "Pagination URL is untrusted"):
            gr.fetch_all_releases(self.repo, "https://api.github.com", None, fetch)

    def test_untrusted_download_domain_is_rejected(self):
        asset = {
            "name": "app.apk",
            "browser_download_url": "https://evil.example/app.apk",
            "size": 100,
        }
        with self.assertRaisesRegex(gr.SyncError, "untrusted download URL"):
            gr.classify_asset(asset, self.repo, self.current_tag)

    def test_download_url_must_match_repository_and_release(self):
        wrong_repo = {
            "name": "app.apk",
            "browser_download_url":
                "https://github.com/other/repo/releases/download/app-v1.0.0/app.apk",
            "size": 100,
        }
        with self.assertRaisesRegex(gr.SyncError, "does not match repository"):
            gr.classify_asset(wrong_repo, self.repo, self.current_tag)

        wrong_tag = {
            "name": "app.apk",
            "browser_download_url":
                "https://github.com/owner/repo/releases/download/app-v9.9.9/app.apk",
            "size": 100,
        }
        with self.assertRaisesRegex(gr.SyncError, "does not match release"):
            gr.classify_asset(wrong_tag, self.repo, self.current_tag)

    def test_download_url_must_match_asset_file_name(self):
        mismatched_file_name = {
            "name": "app.apk",
            "browser_download_url":
                "https://github.com/owner/repo/releases/download/app-v1.0.0/different.apk",
            "size": 100,
        }
        with self.assertRaisesRegex(gr.SyncError, "unexpected asset path"):
            gr.classify_asset(mismatched_file_name, self.repo, self.current_tag)

    def test_pagination_rejects_duplicate_page_parameter(self):
        url = "https://api.github.com/repos/owner/repo/releases?per_page=100&page=1&page=2"
        with self.assertRaisesRegex(gr.SyncError, "duplicate page parameter"):
            gr.validate_pagination_url(url, "https://api.github.com", self.repo)

    def test_pagination_rejects_nonnumeric_page_parameter(self):
        url = "https://api.github.com/repos/owner/repo/releases?per_page=100&page=abc"
        with self.assertRaisesRegex(gr.SyncError, "invalid page value"):
            gr.validate_pagination_url(url, "https://api.github.com", self.repo)

    def test_pagination_rejects_empty_per_page_parameter(self):
        url = "https://api.github.com/repos/owner/repo/releases?per_page=&page=1"
        with self.assertRaisesRegex(gr.SyncError, "invalid per_page value"):
            gr.validate_pagination_url(url, "https://api.github.com", self.repo)

    def test_pagination_rejects_duplicate_per_page_parameter(self):
        url = "https://api.github.com/repos/owner/repo/releases?per_page=100&per_page=50&page=1"
        with self.assertRaisesRegex(gr.SyncError, "duplicate per_page parameter"):
            gr.validate_pagination_url(url, "https://api.github.com", self.repo)

    def test_pagination_rejects_invalid_per_page_parameter(self):
        for per_page in ("0", "101", "-1", "many"):
            with self.subTest(per_page=per_page):
                url = (
                    "https://api.github.com/repos/owner/repo/releases"
                    f"?per_page={per_page}&page=1"
                )
                with self.assertRaisesRegex(gr.SyncError, "invalid per_page value"):
                    gr.validate_pagination_url(url, "https://api.github.com", self.repo)

    def test_missing_current_release_tag_stops_generation(self):
        def fetch(url, token):
            return [self.live_release("app-v0.9.0")], None

        with self.assertRaisesRegex(gr.SyncError, "currentReleaseTag"):
            gr.generate_archive(
                self.app_payload(),
                self.old_archive(releases=[]),
                fetch_json=fetch,
            )

    def test_old_archive_repository_mismatch_stops_generation(self):
        old = self.old_archive(repository="other/repo")
        with self.assertRaisesRegex(gr.SyncError, "old archive repository mismatch"):
            gr.generate_archive(
                self.app_payload(),
                old,
                fetch_json=lambda url, token: ([self.live_release()], None),
            )

    def test_old_archive_tag_prefix_mismatch_stops_generation(self):
        old = self.old_archive(prefix="other-v")
        with self.assertRaisesRegex(gr.SyncError, "old archive tagPrefix mismatch"):
            gr.generate_archive(
                self.app_payload(),
                old,
                fetch_json=lambda url, token: ([self.live_release()], None),
            )

    def test_second_app_failure_cancels_whole_generation(self):
        apps = self.app_payload(app_id="first")
        apps["apps"].append({
            "id": "second",
            "releaseArchive": {
                "repository": self.repo,
                "tagPrefix": "second-v",
                "currentReleaseTag": "second-v1.0.0",
            },
        })
        calls = []

        def fetch(url, token):
            calls.append(url)
            if "page=" in url:
                if len(calls) == 1:
                    return [self.live_release()], None
                return [self.live_release("second-v0.9.0")], None
            return [], None

        with self.assertRaisesRegex(gr.SyncError, "currentReleaseTag"):
            gr.generate_archive(apps, self.old_archive(app_id="first"), fetch_json=fetch)

    def test_old_assets_are_preserved_when_absent_from_live_response(self):
        historical_tag = "app-v0.9.0"
        old_asset = {
            "platform": "windows",
            "format": "exe",
            "fileName": "old.exe",
            "downloadUrl":
                "https://github.com/owner/repo/releases/download/app-v0.9.0/old.exe",
            "sizeBytes": 123,
            "fileSize": "1 MB",
            "sha256": "a" * 64,
        }
        old_release = {
            "tag": historical_tag,
            "name": "Release",
            "publishedAt": "2027-01-01T12:00:00Z",
            "releaseDate": "2027-01-01",
            "platformVersions": {"windows": "1.0.0"},
            "assets": [old_asset],
        }
        old = self.old_archive(releases=[old_release])
        current_live = self.live_release()
        historical_live = self.live_release(historical_tag, assets=[])
        historical_live["id"] = 124
        archive = gr.generate_archive(
            self.app_payload(),
            old,
            fetch_json=lambda url, token: (
                [current_live, historical_live],
                None,
            ),
        )
        releases = archive["apps"][0]["releases"]
        historical_release = next(release for release in releases if release["tag"] == historical_tag)
        self.assertEqual(historical_release["assets"][0]["fileName"], "old.exe")

    def test_linux_classification_requires_clear_extension(self):
        appimage = gr.classify_asset({
            "name": "app.AppImage",
            "browser_download_url":
                "https://github.com/owner/repo/releases/download/app-v1.0.0/app.AppImage",
            "size": 100,
        })
        zip_asset = gr.classify_asset({
            "name": "app.zip",
            "browser_download_url":
                "https://github.com/owner/repo/releases/download/app-v1.0.0/app.zip",
            "size": 100,
        })
        apk_asset = gr.classify_asset({
            "name": "app.apk",
            "browser_download_url":
                "https://github.com/owner/repo/releases/download/app-v1.0.0/app.apk",
            "size": 100,
        })
        exe_asset = gr.classify_asset({
            "name": "app.exe",
            "browser_download_url":
                "https://github.com/owner/repo/releases/download/app-v1.0.0/app.exe",
            "size": 100,
        })
        self.assertEqual(appimage["platform"], "linux")
        self.assertIsNone(zip_asset["platform"])
        self.assertEqual(apk_asset["platform"], "android")
        self.assertEqual(exe_asset["platform"], "windows")

    def test_write_mock_main_path_does_not_write_when_archive_is_unchanged(self):
        # Mock main-path test: generate_archive is mocked; no real synchronization is performed.
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            apps_path = root / "apps.json"
            output_path = root / "releases.json"
            apps_path.write_text(json.dumps(self.app_payload()), encoding="utf-8")
            archive = {
                "schemaVersion": 1,
                "apps": [{
                    "id": "app",
                    "repository": self.repo,
                    "tagPrefix": self.prefix,
                    "releases": [],
                }],
            }
            output_path.write_text(gr.canonical_json(archive), encoding="utf-8")
            before = hashlib.sha256(output_path.read_bytes()).hexdigest()
            old_cwd = os.getcwd()
            os.chdir(root)
            try:
                with mock.patch.object(gr, "generate_archive", return_value=archive):
                    rc = gr.main(["--write", "--apps", "apps.json", "--output", "releases.json"])
            finally:
                os.chdir(old_cwd)
            after = hashlib.sha256(output_path.read_bytes()).hexdigest()
            self.assertEqual(rc, 0)
            self.assertEqual(before, after)

    def test_dry_run_mock_main_path_prints_and_does_not_write(self):
        # Mock main-path test: generate_archive is mocked; no real synchronization is performed.
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            apps_path = root / "apps.json"
            output_path = root / "releases.json"
            apps_path.write_text(json.dumps(self.app_payload()), encoding="utf-8")
            output_path.write_text("{}", encoding="utf-8")
            archive = {
                "schemaVersion": 1,
                "apps": [{
                    "id": "app",
                    "repository": self.repo,
                    "tagPrefix": self.prefix,
                    "releases": [],
                }],
            }
            old_cwd = os.getcwd()
            os.chdir(root)
            try:
                with mock.patch.object(gr, "generate_archive", return_value=archive):
                    rc = gr.main(["--dry-run", "--apps", "apps.json", "--output", "releases.json"])
            finally:
                os.chdir(old_cwd)
            self.assertEqual(rc, 0)
            self.assertEqual(output_path.read_text(encoding="utf-8"), "{}")

    def test_write_mock_main_path_writes_changed_archive(self):
        # Mock main-path test: generate_archive is mocked; no real synchronization is performed.
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            apps_path = root / "apps.json"
            output_path = root / "releases.json"
            apps_path.write_text(json.dumps(self.app_payload()), encoding="utf-8")
            old_archive = {
                "schemaVersion": 1,
                "apps": [{
                    "id": "app",
                    "repository": "other/repo",
                    "tagPrefix": self.prefix,
                    "releases": [],
                }],
            }
            output_path.write_text(gr.canonical_json(old_archive), encoding="utf-8")
            archive = {
                "schemaVersion": 1,
                "apps": [{
                    "id": "app",
                    "repository": self.repo,
                    "tagPrefix": self.prefix,
                    "releases": [],
                }],
            }
            old_cwd = os.getcwd()
            os.chdir(root)
            try:
                with mock.patch.object(gr, "generate_archive", return_value=archive):
                    rc = gr.main(["--write", "--apps", "apps.json", "--output", "releases.json"])
            finally:
                os.chdir(old_cwd)
            self.assertEqual(rc, 0)
            self.assertEqual(json.loads(output_path.read_text(encoding="utf-8"))["schemaVersion"], 1)

    def test_write_integration_with_fetch_json_mock_writes_valid_archive(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            apps_path = root / "apps.json"
            output_path = root / "releases.json"
            apps_path.write_text(json.dumps(self.app_payload()), encoding="utf-8")

            live_asset = {
                "name": "app.exe",
                "browser_download_url":
                    "https://github.com/owner/repo/releases/download/app-v1.0.0/app.exe",
                "size": 456,
            }
            live_release = self.live_release(assets=[live_asset])
            historical_asset = {
                "name": "old.exe",
                "browser_download_url":
                    "https://github.com/owner/repo/releases/download/app-v0.9.0/old.exe",
                "size": 123,
            }
            historical_release = self.live_release(
                tag="app-v0.9.0",
                assets=[historical_asset],
            )
            historical_release["id"] = 124

            def fetch(url, token):
                return [live_release, historical_release], None

            old_cwd = os.getcwd()
            os.chdir(root)
            try:
                rc = gr.main(
                    ["--write", "--apps", "apps.json", "--output", "releases.json"],
                    fetch_json=fetch,
                )
            finally:
                os.chdir(old_cwd)

            self.assertEqual(rc, 0)
            archive = json.loads(output_path.read_text(encoding="utf-8"))
            gr.validate_archive(archive)
            app = archive["apps"][0]
            self.assertEqual(app["repository"], self.repo)
            self.assertEqual([release["tag"] for release in app["releases"]], ["app-v0.9.0"])


if __name__ == "__main__":
    unittest.main()
