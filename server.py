import argparse
import json
import logging
import os
import sqlite3
import uuid
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


SITE = Path(__file__).resolve().parent / "site"
MAX_BODY = 1024 * 1024
LEVELS = {"laag", "midden", "hoog"}
DIFFICULTIES = LEVELS | {"gemengd"}


def initialize_database(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(path) as db:
        db.execute(
            """CREATE TABLE IF NOT EXISTS tests (
                id TEXT PRIMARY KEY, name TEXT NOT NULL, completed_at TEXT NOT NULL,
                level TEXT NOT NULL, difficulty TEXT NOT NULL, total INTEGER NOT NULL,
                correct INTEGER NOT NULL, records TEXT NOT NULL
            )"""
        )


def validate_result(data):
    if not isinstance(data, dict):
        raise ValueError("Ongeldige toetsgegevens.")
    try:
        test_id = str(uuid.UUID(data["id"]))
    except (KeyError, ValueError, TypeError, AttributeError):
        raise ValueError("Ongeldige toetscode.") from None
    name = data.get("name")
    if not isinstance(name, str) or not name.strip() or len(name.strip()) > 60 or any(ord(c) < 32 for c in name):
        raise ValueError("Vul een naam van maximaal 60 tekens in.")
    level = data.get("level")
    difficulty = data.get("difficulty")
    if not isinstance(level, str) or not isinstance(difficulty, str) or level not in LEVELS or difficulty not in DIFFICULTIES:
        raise ValueError("Ongeldig niveau.")
    records = data.get("records")
    if not isinstance(records, list) or not 1 <= len(records) <= 150:
        raise ValueError("Ongeldig aantal antwoorden.")
    cleaned = []
    for record in records:
        if not isinstance(record, dict) or not isinstance(record.get("question"), dict):
            raise ValueError("Ongeldig antwoord.")
        question = record["question"]
        lesson = question.get("lesson")
        if type(lesson) is not int or lesson not in range(1, 7):
            raise ValueError("Ongeldige les.")
        for field in ("q", "a", "why"):
            if not isinstance(question.get(field), str) or not 0 < len(question[field]) <= 2000:
                raise ValueError("Ongeldige vraag of uitleg.")
        options = record.get("options")
        chosen = record.get("chosen")
        if (
            not isinstance(options, list) or len(options) != 4
            or any(not isinstance(option, str) or not 0 < len(option) <= 2000 for option in options)
            or len(set(options)) != 4 or question["a"] not in options or chosen not in options
        ):
            raise ValueError("Ongeldige antwoordkeuzes.")
        cleaned.append({
            "question": {key: question[key] for key in ("lesson", "q", "a", "why")},
            "chosen": chosen, "options": options,
        })
    return test_id, name.strip(), level, difficulty, cleaned


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, database, **kwargs):
        self.database = database
        super().__init__(*args, directory=str(SITE), **kwargs)

    def api_allowed(self, mutation=False):
        try:
            host = self.headers.get("Host", "")
            parsed = urlsplit("//" + host)
            if parsed.hostname not in {"localhost", "127.0.0.1", "::1"} or parsed.username or parsed.password:
                return False
            origin = self.headers.get("Origin")
            return (not mutation and not origin) or origin == f"http://{host}"
        except ValueError:
            return False

    def respond(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if not path.startswith("/api/"):
            return super().do_GET()
        if not self.api_allowed():
            return self.respond(403, {"error": "Alleen lokaal beschikbaar."})
        try:
            with sqlite3.connect(self.database) as db:
                db.row_factory = sqlite3.Row
                if path == "/api/names":
                    names = [row["name"] for row in db.execute("SELECT DISTINCT name FROM tests ORDER BY name COLLATE NOCASE")]
                    return self.respond(200, names)
                if path == "/api/tests":
                    rows = db.execute(
                        "SELECT id, name, completed_at, level, difficulty, total, correct FROM tests ORDER BY completed_at DESC, rowid DESC"
                    ).fetchall()
                    return self.respond(200, [dict(row) for row in rows])
                if path.startswith("/api/tests/"):
                    test_id = path.removeprefix("/api/tests/")
                    row = db.execute("SELECT * FROM tests WHERE id = ?", (test_id,)).fetchone()
                    if row is None:
                        return self.respond(404, {"error": "Toets niet gevonden."})
                    result = dict(row)
                    result["records"] = json.loads(result["records"])
                    return self.respond(200, result)
            return self.respond(404, {"error": "Pagina niet gevonden."})
        except sqlite3.Error:
            logging.exception("Fout bij het lezen van toetsgegevens")
            return self.respond(500, {"error": "Toetsgegevens konden niet worden gelezen."})

    def do_POST(self):
        if urlsplit(self.path).path != "/api/tests":
            return self.respond(404, {"error": "Pagina niet gevonden."})
        if not self.api_allowed(mutation=True):
            return self.respond(403, {"error": "Alleen lokaal beschikbaar."})
        if self.headers.get_content_type() != "application/json":
            return self.respond(415, {"error": "Verwacht JSON."})
        try:
            length = int(self.headers.get("Content-Length", ""))
            if not 0 < length <= MAX_BODY:
                raise ValueError("Ongeldige grootte van de toets.")
            data = json.loads(self.rfile.read(length))
            test_id, name, level, difficulty, records = validate_result(data)
        except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
            return self.respond(400, {"error": "Ongeldige toetsgegevens. Controleer de naam en antwoorden."})
        serialized = json.dumps(records, ensure_ascii=False, separators=(",", ":"))
        correct = sum(record["chosen"] == record["question"]["a"] for record in records)
        try:
            with sqlite3.connect(self.database) as db:
                cursor = db.execute(
                    "INSERT OR IGNORE INTO tests VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (test_id, name, datetime.now(timezone.utc).isoformat(), level, difficulty, len(records), correct, serialized),
                )
                existing = db.execute(
                    "SELECT name, level, difficulty, records FROM tests WHERE id = ?", (test_id,)
                ).fetchone()
                if existing != (name, level, difficulty, serialized):
                    return self.respond(409, {"error": "Deze toetscode bestaat al met andere antwoorden."})
                created = cursor.rowcount == 1
            return self.respond(201 if created else 200, {"id": test_id})
        except sqlite3.Error:
            logging.exception("Fout bij het opslaan van een toets")
            return self.respond(500, {"error": "De toets kon niet worden opgeslagen."})

    def do_DELETE(self):
        path = urlsplit(self.path).path
        if not path.startswith("/api/tests/"):
            return self.respond(404, {"error": "Pagina niet gevonden."})
        if not self.api_allowed(mutation=True):
            return self.respond(403, {"error": "Alleen lokaal beschikbaar."})
        try:
            with sqlite3.connect(self.database) as db:
                cursor = db.execute("DELETE FROM tests WHERE id = ?", (path.removeprefix("/api/tests/"),))
                if not cursor.rowcount:
                    return self.respond(404, {"error": "Toets niet gevonden."})
            return self.respond(200, {"deleted": True})
        except sqlite3.Error:
            logging.exception("Fout bij het verwijderen van een toets")
            return self.respond(500, {"error": "De toets kon niet worden verwijderd."})


def make_server(host, port, data_dir):
    database = Path(data_dir) / "toetsen.sqlite3"
    initialize_database(database)
    handler = partial(Handler, database=database)
    return ThreadingHTTPServer((host, port), handler)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Tijdreisclub met lokale toetsopslag")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--data-dir", default=os.environ.get("DATA_DIR", "data"))
    args = parser.parse_args()
    with make_server(args.host, args.port, args.data_dir) as server:
        print(f"Tijdreisclub draait op http://{args.host}:{args.port}", flush=True)
        server.serve_forever()
