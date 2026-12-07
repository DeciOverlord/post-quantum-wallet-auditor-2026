"""Local API and command line entry point for the post-quantum auditor.

The auditor is read-only: it classifies an address, serves the migration guide
and builds a demo news series. It never touches a key and it never connects to
a wallet.

Run the API:
    python src/backend/main.py

Print a short summary:
    python src/backend/main.py --summary
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import parse_qs, urlparse

try:
    from .address_auditor import AddressAuditor
    from .migration_guide import MigrationGuide
    from .panic_tracker import PanicTracker
except ImportError:
    # Running as a script: python src/backend/main.py
    from address_auditor import AddressAuditor
    from migration_guide import MigrationGuide
    from panic_tracker import PanicTracker

HOST = "127.0.0.1"
DEFAULT_PORT = 8795


class AuditorHandler(BaseHTTPRequestHandler):
    """Small JSON API for the React UI."""

    server_version = "PQAuditor/1.0"

    def do_OPTIONS(self) -> None:
        self._send_empty(204)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path == "/api/health":
            self._send_json({"status": "ok", "version": "1.0.0"})
            return

        if path == "/api/audit":
            address = self._text(query, "address", "")
            result = self.server.auditor.audit_address(address)
            self._send_json(asdict(result))
            return

        if path == "/api/migration":
            steps = self.server.guide.get_migration_steps()
            self._send_json([asdict(item) for item in steps])
            return

        if path == "/api/correlation":
            points = self.server.tracker.get_correlation_7d()
            self._send_json([asdict(point) for point in points])
            return

        self._send_json({"error": "not found"}, 404)

    def log_message(self, format: str, *args: Any) -> None:
        print("[api] " + (format % args))

    @staticmethod
    def _text(query: dict[str, list[str]], key: str, fallback: str) -> str:
        values = query.get(key)

        if not values:
            return fallback

        return values[0].strip()

    def _send_json(self, payload: Any, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")

        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def _send_empty(self, status: int) -> None:
        self.send_response(status)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()


def run_server(port: int) -> None:
    """Start the local API on the loopback interface."""
    server = ThreadingHTTPServer((HOST, port), AuditorHandler)
    server.auditor = AddressAuditor()
    server.guide = MigrationGuide()
    server.tracker = PanicTracker()

    print("Post-quantum auditor API listening on http://" + HOST + ":" + str(port))

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Stopping the auditor API.")
    finally:
        server.server_close()


def run_summary() -> None:
    """Print a short data summary for a terminal check."""
    auditor = AddressAuditor()
    guide = MigrationGuide()
    tracker = PanicTracker()

    sample = auditor.audit_address("bc1qexampleaddress")
    steps = guide.get_migration_steps()
    points = tracker.get_correlation_7d()

    print("Post-quantum auditor data")
    print("  Address type  : " + sample.type)
    print("  Risk level    : " + sample.risk_level)
    print("  Migration steps: " + str(len(steps)))
    print("  Series points : " + str(len(points)))


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="pq-auditor",
        description="Local API and CLI for the post-quantum wallet auditor.",
    )
    parser.add_argument(
        "--summary",
        action="store_true",
        help="print the data summary and exit",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=DEFAULT_PORT,
        help="port for the local API (default: 8795)",
    )

    args = parser.parse_args()

    if args.summary:
        run_summary()
        return

    run_server(args.port)


if __name__ == "__main__":
    main()
