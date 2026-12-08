import http.client
import json
import tempfile
import threading
import unittest
import uuid

import server


class StorageTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.start_server()
        self.payload = {
            "id": str(uuid.uuid4()),
            "name": "  Sam  ",
            "level": "laag",
            "difficulty": "hoog",
            "records": [
                {
                    "question": {"lesson": 1, "q": "Vraag?", "a": "Goed", "why": "Uitleg"},
                    "options": ["Goed", "Bijna", "Anders", "Nog anders"],
                    "chosen": "Bijna",
                }
            ],
        }

    def start_server(self):
        self.server = server.make_server("127.0.0.1", 0, self.directory.name)
        self.port = self.server.server_address[1]
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def stop_server(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def tearDown(self):
        self.stop_server()
        self.directory.cleanup()

    def request(self, method, path, body=None, origin=True, host=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=3)
        headers = {"Host": host or f"127.0.0.1:{self.port}"}
        if origin:
            headers["Origin"] = f"http://127.0.0.1:{self.port}"
        if body is not None:
            body = json.dumps(body).encode()
            headers["Content-Type"] = "application/json"
        conn.request(method, path, body=body, headers=headers)
        response = conn.getresponse()
        data = json.loads(response.read())
        conn.close()
        return response.status, data

    def test_persistence_retry_and_delete(self):
        self.assertEqual(self.request("POST", "/api/tests", self.payload)[0], 201)
        self.assertEqual(self.request("POST", "/api/tests", self.payload)[0], 200)
        changed = dict(self.payload, name="Anders")
        self.assertEqual(self.request("POST", "/api/tests", changed)[0], 409)
        self.stop_server()
        self.start_server()
        status, names = self.request("GET", "/api/names")
        self.assertEqual((status, names), (200, ["Sam"]))
        status, tests = self.request("GET", "/api/tests")
        self.assertEqual((status, len(tests), tests[0]["correct"], tests[0]["total"]), (200, 1, 0, 1))
        status, detail = self.request("GET", "/api/tests/" + self.payload["id"])
        self.assertEqual(status, 200)
        self.assertEqual(detail["records"], self.payload["records"])
        self.assertEqual(self.request("DELETE", "/api/tests/" + self.payload["id"])[0], 200)
        self.assertEqual(self.request("GET", "/api/tests/" + self.payload["id"])[0], 404)
        self.assertEqual(self.request("GET", "/api/names")[1], [])

    def test_invalid_requests_and_origin(self):
        self.assertEqual(self.request("POST", "/api/tests", self.payload, origin=False)[0], 403)
        self.assertEqual(self.request("GET", "/api/tests", host="example.org")[0], 403)
        self.assertEqual(self.request("POST", "/api/tests", dict(self.payload, level=[]))[0], 400)
        self.assertEqual(self.request("POST", "/api/tests", dict(self.payload, name=" "))[0], 400)
        bad_record = dict(self.payload["records"][0], chosen="Niet gekozen")
        self.assertEqual(self.request("POST", "/api/tests", dict(self.payload, records=[bad_record]))[0], 400)
        self.assertEqual(self.request("GET", "/api/tests")[1], [])


if __name__ == "__main__":
    unittest.main()
