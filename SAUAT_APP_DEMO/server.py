"""Local SAUAT demo server with email accounts and persistent progress."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import smtplib
import sqlite3
import time
from contextlib import closing
from datetime import datetime, timezone
from email.message import EmailMessage
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("SAUAT_DB", ROOT / ".data" / "sauat.sqlite3"))
COOKIE = "sauat_session"
SESSION_SECONDS = 7 * 24 * 60 * 60
PASSWORD_ROUNDS = 600_000
MAX_BODY = 128 * 1024


def db():
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def init_db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with closing(db()) as connection:
        connection.execute("PRAGMA journal_mode = WAL")
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY,
                email TEXT NOT NULL,
                email_key TEXT NOT NULL UNIQUE,
                salt BLOB NOT NULL,
                password_hash BLOB NOT NULL,
                recovery_hash TEXT,
                state_json TEXT NOT NULL DEFAULT '{}',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS password_resets (
                user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
                code_hash BLOB NOT NULL,
                salt BLOB NOT NULL,
                expires_at INTEGER NOT NULL,
                requested_at INTEGER NOT NULL,
                attempts INTEGER NOT NULL DEFAULT 0
            );
            """
        )
        columns = {row[1] for row in connection.execute("PRAGMA table_info(users)")}
        if "nickname" in columns and "email" not in columns:
            connection.execute("ALTER TABLE users RENAME COLUMN nickname TO email")
            connection.execute("ALTER TABLE users RENAME COLUMN nickname_key TO email_key")
        if "recovery_hash" not in columns:
            connection.execute("ALTER TABLE users ADD COLUMN recovery_hash TEXT")
        connection.commit()


def password_hash(password: str, salt: bytes) -> bytes:
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PASSWORD_ROUNDS)


def mail_ready():
    return all(os.environ.get(name) for name in ("SAUAT_SMTP_HOST", "SAUAT_SMTP_USER", "SAUAT_SMTP_PASSWORD", "SAUAT_SMTP_FROM"))


def send_reset_email(address, code):
    host = os.environ["SAUAT_SMTP_HOST"]
    port = int(os.environ.get("SAUAT_SMTP_PORT", "587"))
    message = EmailMessage()
    message["From"] = os.environ["SAUAT_SMTP_FROM"]
    message["To"] = address
    message["Subject"] = "SAUAT: код восстановления / қалпына келтіру коды"
    message.set_content(
        f"Код для смены пароля SAUAT: {code}\nКод действует 10 минут. Если вы не запрашивали смену пароля, игнорируйте письмо.\n\n"
        f"SAUAT құпиясөзін өзгерту коды: {code}\nКод 10 минут жарамды. Сұратпасаңыз, бұл хатты елемеңіз."
    )
    if port == 465:
        with smtplib.SMTP_SSL(host, port, timeout=10) as smtp:
            smtp.login(os.environ["SAUAT_SMTP_USER"], os.environ["SAUAT_SMTP_PASSWORD"])
            smtp.send_message(message)
    else:
        with smtplib.SMTP(host, port, timeout=10) as smtp:
            smtp.starttls()
            smtp.login(os.environ["SAUAT_SMTP_USER"], os.environ["SAUAT_SMTP_PASSWORD"])
            smtp.send_message(message)


def valid_email(value):
    if not isinstance(value, str) or len(value) > 254:
        return False
    if not re.fullmatch(r"[^\s@]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", value):
        return False
    local, domain = value.rsplit("@", 1)
    return len(local) <= 64 and not domain.startswith(".") and not domain.endswith(".") and ".." not in domain


def clean_state(value):
    if not isinstance(value, dict):
        return {}
    result = {}
    result["lang"] = "kk" if value.get("lang") == "kk" else "ru"
    result["theme"] = "dark" if value.get("theme") == "dark" else "light"
    for case_id in ("case_001", "case_002", "case_003"):
        number = value.get(case_id)
        if isinstance(number, int) and not isinstance(number, bool):
            result[case_id] = max(0, min(number, 4))
    for key in ("diag_pre", "diag_post"):
        item = value.get(key)
        if isinstance(item, dict):
            score = item.get("score")
            date = item.get("date")
            if isinstance(score, int) and not isinstance(score, bool) and 0 <= score <= 6:
                result[key] = {"score": score, "date": date[:40] if isinstance(date, str) else ""}
    events = value.get("events")
    if isinstance(events, list):
        result["events"] = []
        for event in events[-500:]:
            if not isinstance(event, dict):
                continue
            case_id, task_id, skill = (event.get(key) for key in ("caseId", "taskId", "skill"))
            if case_id not in ("case_001", "case_002", "case_003") or task_id not in ("t1", "t2", "t3", "t4") or skill not in ("fact", "inference", "check"):
                continue
            hints = event.get("hints", 0)
            result["events"].append({
                "caseId": case_id,
                "taskId": task_id,
                "skill": skill,
                "answerOk": event.get("answerOk") is True,
                "evidenceOk": event.get("evidenceOk") is True,
                "hints": max(0, min(hints, 3)) if isinstance(hints, int) and not isinstance(hints, bool) else 0,
                "at": str(event.get("at", ""))[:40],
            })
    return result


def public_user(row):
    return {"id": row["id"], "email": row["email"]}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'")
        super().end_headers()

    def json_response(self, status, payload, cookie=None):
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(data)

    def session_cookie(self, token, clear=False):
        parts = [f"{COOKIE}={token}", "Path=/", "HttpOnly", "SameSite=Strict"]
        parts.append("Max-Age=0" if clear else f"Max-Age={SESSION_SECONDS}")
        if os.environ.get("SAUAT_HTTPS") == "1":
            parts.append("Secure")
        return "; ".join(parts)

    def current_user(self):
        cookies = SimpleCookie()
        try:
            cookies.load(self.headers.get("Cookie", ""))
            token = cookies[COOKIE].value if COOKIE in cookies else ""
        except Exception:
            return None
        if not token:
            return None
        digest = hashlib.sha256(token.encode("ascii", "ignore")).hexdigest()
        with closing(db()) as connection:
            return connection.execute(
                "SELECT users.* FROM sessions JOIN users ON users.id = sessions.user_id "
                "WHERE token_hash = ? AND expires_at > ?", (digest, int(time.time()))
            ).fetchone()

    def issue_session(self, user_id):
        token = secrets.token_urlsafe(32)
        digest = hashlib.sha256(token.encode("ascii")).hexdigest()
        with closing(db()) as connection:
            connection.execute("INSERT INTO sessions VALUES (?, ?, ?)", (digest, user_id, int(time.time()) + SESSION_SECONDS))
            connection.commit()
        return self.session_cookie(token)

    def read_json(self):
        if self.headers.get("Content-Type", "").split(";", 1)[0] != "application/json":
            return None
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= MAX_BODY:
                return None
            return json.loads(self.rfile.read(size))
        except (ValueError, UnicodeDecodeError):
            return None

    def same_origin(self):
        origin = self.headers.get("Origin", "")
        host = self.headers.get("Host", "")
        expected_scheme = "https" if os.environ.get("SAUAT_HTTPS") == "1" else "http"
        return origin == f"{expected_scheme}://{host}"

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if path == "/api/me":
            user = self.current_user()
            self.json_response(200, {"user": public_user(user) if user else None, "state": json.loads(user["state_json"]) if user else None})
            return
        allowed = path in ("/", "/index.html", "/comfortable.css", "/app.js", "/data.js")
        if path.startswith("/assets/") and len(Path(path).parts) == 3 and Path(path).name not in ("", ".", "..") and Path(path).suffix.lower() in (".png", ".jpg", ".jpeg", ".webp", ".svg"):
            allowed = True
        if not allowed:
            self.send_error(404)
            return
        super().do_GET()

    def do_POST(self):
        path = urlsplit(self.path).path
        if path not in ("/api/register", "/api/login", "/api/logout", "/api/state", "/api/recover", "/api/send-reset-code"):
            self.json_response(404, {"error": "not_found"})
            return
        if not self.same_origin():
            self.json_response(403, {"error": "origin"})
            return
        body = self.read_json()
        if not isinstance(body, dict):
            self.json_response(400, {"error": "invalid_json"})
            return
        if path == "/api/register":
            self.register(body)
        elif path == "/api/login":
            self.login(body)
        elif path == "/api/logout":
            self.logout()
        elif path == "/api/recover":
            self.recover(body)
        elif path == "/api/send-reset-code":
            self.send_reset_code(body)
        else:
            self.save_state(body)

    def register(self, body):
        email, password = body.get("email"), body.get("password")
        if not valid_email(email):
            self.json_response(400, {"error": "invalid_email"})
            return
        if not isinstance(password, str) or not 8 <= len(password) <= 128:
            self.json_response(400, {"error": "weak_password"})
            return
        state = clean_state(body.get("state"))
        now = datetime.now(timezone.utc).isoformat()
        salt = secrets.token_bytes(16)
        with closing(db()) as connection:
            try:
                cursor = connection.execute(
                    "INSERT INTO users (email, email_key, salt, password_hash, state_json, created_at, updated_at) "
                    "VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (email, email.casefold(), salt, password_hash(password, salt), json.dumps(state, ensure_ascii=False), now, now),
                )
                connection.commit()
            except sqlite3.IntegrityError:
                self.json_response(409, {"error": "email_taken"})
                return
        self.json_response(201, {"user": {"id": cursor.lastrowid, "email": email}, "state": state}, self.issue_session(cursor.lastrowid))

    def login(self, body):
        email, password = body.get("email"), body.get("password")
        if not isinstance(email, str) or not isinstance(password, str) or len(password) > 128:
            self.json_response(401, {"error": "invalid_credentials"})
            return
        with closing(db()) as connection:
            user = connection.execute("SELECT * FROM users WHERE email_key = ?", (email.casefold(),)).fetchone()
        if user is None or not hmac.compare_digest(user["password_hash"], password_hash(password, user["salt"])):
            self.json_response(401, {"error": "invalid_credentials"})
            return
        self.json_response(200, {"user": public_user(user), "state": json.loads(user["state_json"])}, self.issue_session(user["id"]))

    def logout(self):
        cookies = SimpleCookie()
        try:
            cookies.load(self.headers.get("Cookie", ""))
            token = cookies[COOKIE].value if COOKIE in cookies else ""
        except Exception:
            token = ""
        if token:
            digest = hashlib.sha256(token.encode("ascii", "ignore")).hexdigest()
            with closing(db()) as connection:
                connection.execute("DELETE FROM sessions WHERE token_hash = ?", (digest,))
                connection.commit()
        self.json_response(200, {"ok": True}, self.session_cookie("", clear=True))

    def send_reset_code(self, body):
        email = body.get("email")
        if not valid_email(email):
            self.json_response(400, {"error": "invalid_email"})
            return
        if not mail_ready():
            self.json_response(503, {"error": "mail_not_configured"})
            return
        now = int(time.time())
        with closing(db()) as connection:
            user = connection.execute("SELECT * FROM users WHERE email_key = ?", (email.casefold(),)).fetchone()
            if user is None:
                self.json_response(200, {"ok": True})
                return
            pending = connection.execute("SELECT requested_at FROM password_resets WHERE user_id = ?", (user["id"],)).fetchone()
            if pending and now - pending["requested_at"] < 60:
                self.json_response(429, {"error": "try_later"})
                return
            code = f"{secrets.randbelow(100_000_000):08d}"
            salt = secrets.token_bytes(16)
            digest = hashlib.pbkdf2_hmac("sha256", code.encode("ascii"), salt, 200_000)
            try:
                send_reset_email(user["email"], code)
            except (OSError, smtplib.SMTPException, ValueError):
                self.json_response(503, {"error": "mail_unavailable"})
                return
            connection.execute(
                "INSERT INTO password_resets (user_id, code_hash, salt, expires_at, requested_at, attempts) VALUES (?, ?, ?, ?, ?, 0) "
                "ON CONFLICT(user_id) DO UPDATE SET code_hash=excluded.code_hash, salt=excluded.salt, expires_at=excluded.expires_at, requested_at=excluded.requested_at, attempts=0",
                (user["id"], digest, salt, now + 600, now),
            )
            connection.commit()
        self.json_response(200, {"ok": True})

    def recover(self, body):
        email, code, password, confirmation = (body.get(key) for key in ("email", "code", "password", "confirmPassword"))
        if not valid_email(email) or not isinstance(code, str) or not re.fullmatch(r"[0-9]{8}", code):
            self.json_response(400, {"error": "invalid_recovery"})
            return
        if not isinstance(password, str) or not 8 <= len(password) <= 128:
            self.json_response(400, {"error": "weak_password"})
            return
        if password != confirmation:
            self.json_response(400, {"error": "password_mismatch"})
            return
        now = int(time.time())
        with closing(db()) as connection:
            user = connection.execute("SELECT * FROM users WHERE email_key = ?", (email.casefold(),)).fetchone()
            reset = connection.execute("SELECT * FROM password_resets WHERE user_id = ?", (user["id"],)).fetchone() if user else None
            if reset is None or reset["expires_at"] < now or reset["attempts"] >= 5:
                self.json_response(401, {"error": "invalid_recovery"})
                return
            candidate = hashlib.pbkdf2_hmac("sha256", code.encode("ascii"), reset["salt"], 200_000)
            if not hmac.compare_digest(reset["code_hash"], candidate):
                connection.execute("UPDATE password_resets SET attempts = attempts + 1 WHERE user_id = ?", (user["id"],))
                connection.commit()
                self.json_response(401, {"error": "invalid_recovery"})
                return
            salt = secrets.token_bytes(16)
            connection.execute("UPDATE users SET salt = ?, password_hash = ?, updated_at = ? WHERE id = ?",
                               (salt, password_hash(password, salt), datetime.now(timezone.utc).isoformat(), user["id"]))
            connection.execute("DELETE FROM sessions WHERE user_id = ?", (user["id"],))
            connection.execute("DELETE FROM password_resets WHERE user_id = ?", (user["id"],))
            connection.commit()
        self.json_response(200, {"user": public_user(user), "state": json.loads(user["state_json"])}, self.issue_session(user["id"]))

    def save_state(self, body):
        user = self.current_user()
        if user is None:
            self.json_response(401, {"error": "login_required"})
            return
        state = clean_state(body.get("state"))
        with closing(db()) as connection:
            connection.execute("UPDATE users SET state_json = ?, updated_at = ? WHERE id = ?", (json.dumps(state, ensure_ascii=False), datetime.now(timezone.utc).isoformat(), user["id"]))
            connection.commit()
        self.json_response(200, {"ok": True})


def main():
    host = os.environ.get("SAUAT_HOST", "127.0.0.1")
    port = int(os.environ.get("SAUAT_PORT", "8765"))
    init_db()
    server = ThreadingHTTPServer((host, port), Handler)
    print(f"SAUAT running at http://{host}:{port}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
