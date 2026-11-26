"""Integration checks for account persistence and isolation."""

import http.cookiejar
import json
import os
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch

import server


class AccountFlowTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        server.DB_PATH = Path(self.temp.name) / "test.sqlite3"
        server.init_db()
        self.http = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        self.thread = threading.Thread(target=self.http.serve_forever, daemon=True)
        self.thread.start()
        self.base = f"http://127.0.0.1:{self.http.server_port}"

    def tearDown(self):
        self.http.shutdown()
        self.http.server_close()
        self.thread.join(timeout=2)
        self.temp.cleanup()

    def client(self):
        return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))

    def request(self, client, path, payload=None):
        headers = {}
        if payload is not None:
            headers = {"Content-Type": "application/json", "Origin": self.base}
        request = urllib.request.Request(
            self.base + path,
            data=json.dumps(payload).encode() if payload is not None else None,
            headers=headers,
        )
        try:
            with client.open(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def test_results_survive_login_and_stay_private(self):
        first = self.client()
        second = self.client()
        guest = self.client()
        code, data = self.request(first, "/api/register", {
            "email": "reader01@example.com", "password": "a strong password",
            "state": {"lang": "kk", "theme": "dark", "case_001": 2, "diag_pre": {"score": 4, "date": "2026-11-25"}},
        })
        self.assertEqual(code, 201)
        self.assertEqual(data["state"]["diag_pre"]["score"], 4)
        self.assertEqual(self.request(first, "/api/me")[1]["state"]["case_001"], 2)
        self.assertIsNone(self.request(guest, "/api/me")[1]["user"])
        self.assertEqual(self.request(second, "/api/register", {"email": "READER01@example.com", "password": "another password"})[0], 409)
        self.assertEqual(self.request(second, "/api/register", {"email": "reader02@example.com", "password": "another password"})[0], 201)
        self.assertNotIn("diag_pre", self.request(second, "/api/me")[1]["state"])
        self.assertEqual(self.request(first, "/api/state", {"state": {"diag_post": {"score": 6}, "case_001": 4}})[0], 200)
        self.assertEqual(self.request(first, "/api/logout", {})[0], 200)
        self.assertIsNone(self.request(first, "/api/me")[1]["user"])
        self.assertEqual(self.request(first, "/api/login", {"email": "reader01@example.com", "password": "wrong password"})[0], 401)
        self.assertEqual(self.request(first, "/api/login", {"email": "reader01@example.com", "password": "a strong password"})[0], 200)
        self.assertEqual(self.request(first, "/api/me")[1]["state"]["diag_post"]["score"], 6)
        self.assertEqual(self.request(second, "/api/me")[1]["state"].get("case_001"), None)
        for path in ("/server.py", "/.data/test.sqlite3"):
            with self.assertRaises(urllib.error.HTTPError) as blocked:
                second.open(self.base + path)
            self.assertEqual(blocked.exception.code, 404)

    def test_email_code_resets_password_and_preserves_results(self):
        first = self.client()
        second = self.client()
        status, registered = self.request(first, "/api/register", {
            "email": "reset@example.com", "password": "old password",
            "state": {"diag_pre": {"score": 5, "date": "2026-11-25"}},
        })
        self.assertEqual(status, 201)
        self.assertNotIn("recoveryCode", registered)
        self.assertEqual(self.request(second, "/api/send-reset-code", {"email": "reset@example.com"})[0], 503)
        sent = []
        with patch.dict(os.environ, {"SAUAT_SMTP_HOST": "smtp.example.com", "SAUAT_SMTP_USER": "user", "SAUAT_SMTP_PASSWORD": "secret", "SAUAT_SMTP_FROM": "sauat@example.com"}), patch.object(server, "send_reset_email", side_effect=lambda address, code: sent.append((address, code))):
            self.assertEqual(self.request(second, "/api/send-reset-code", {"email": "reset@example.com"})[0], 200)
            self.assertEqual(sent[0][0], "reset@example.com")
            self.assertEqual(len(sent[0][1]), 8)
            self.assertEqual(self.request(second, "/api/send-reset-code", {"email": "reset@example.com"})[0], 429)
            self.assertEqual(self.request(second, "/api/send-reset-code", {"email": "unknown@example.com"})[0], 200)
        code = sent[0][1]
        self.assertEqual(self.request(second, "/api/recover", {
            "email": "reset@example.com", "code": "00000000" if code != "00000000" else "11111111", "password": "new password", "confirmPassword": "new password",
        })[0], 401)
        self.assertEqual(self.request(second, "/api/recover", {
            "email": "reset@example.com", "code": code, "password": "new password", "confirmPassword": "different password",
        })[0], 400)
        status, recovered = self.request(second, "/api/recover", {
            "email": "reset@example.com", "code": code, "password": "new password", "confirmPassword": "new password",
        })
        self.assertEqual(status, 200)
        self.assertEqual(recovered["state"]["diag_pre"]["score"], 5)
        self.assertIsNone(self.request(first, "/api/me")[1]["user"])
        self.assertEqual(self.request(first, "/api/login", {"email": "reset@example.com", "password": "old password"})[0], 401)
        self.assertEqual(self.request(first, "/api/login", {"email": "reset@example.com", "password": "new password"})[0], 200)
        self.assertEqual(self.request(first, "/api/recover", {
            "email": "reset@example.com", "code": code, "password": "third password", "confirmPassword": "third password",
        })[0], 401)


if __name__ == "__main__":
    unittest.main()
