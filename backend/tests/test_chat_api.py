import os
import unittest
from fastapi.testclient import TestClient

from app.main import app
from app.services.extractor_pipeline import BloodReportExtractorPipeline
from app.services.chat_service import ChatService


class TestChatApi(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.pdf_path = os.path.join(os.path.dirname(__file__), "fixtures", "1724_fid.pdf")
        with open(cls.pdf_path, "rb") as f:
            pdf_bytes = f.read()

        # Process and register report
        cls.report = BloodReportExtractorPipeline.process_pdf(pdf_bytes, filename="1724_fid.pdf")
        ChatService.register_report(cls.report)
        cls.report_id = cls.report.report.report_id

    def test_chat_report_not_found(self):
        resp = self.client.post("/api/reports/non_existent_id/chat", json={"question": "What is CD8?"})
        self.assertEqual(resp.status_code, 404)

    def test_chat_empty_question(self):
        resp = self.client.post(f"/api/reports/{self.report_id}/chat", json={"question": "   "})
        self.assertEqual(resp.status_code, 400)

    def test_chat_cd8_question_grounded(self):
        resp = self.client.post(
            f"/api/reports/{self.report_id}/chat",
            json={"question": "Why is my CD8 count high?"}
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("conversation_id", data)
        self.assertTrue(len(data["conversation_id"]) > 0)
        self.assertIn("answer", data)
        self.assertIn("CD 8", data["answer"])
        self.assertIn("1024", data["answer"])
        self.assertIn("HIGH", data["answer"])
        self.assertTrue(len(data["citations"]) > 0)
        self.assertTrue(any("medlineplus" in c["source"].lower() or "nih" in c["source"].lower() for c in data["citations"]))
        self.assertIn("safetyNote", data)
        self.assertTrue("educational" in data["safetyNote"].lower())

    def test_chat_conversation_continuation(self):
        # Turn 1
        resp1 = self.client.post(
            f"/api/reports/{self.report_id}/chat",
            json={"question": "Why is my CD8 high?"}
        )
        self.assertEqual(resp1.status_code, 200)
        conv_id = resp1.json()["conversation_id"]

        # Turn 2 with existing conversation_id
        resp2 = self.client.post(
            f"/api/reports/{self.report_id}/chat",
            json={"question": "What does my CD4/CD8 ratio mean?", "conversation_id": conv_id}
        )
        self.assertEqual(resp2.status_code, 200)
        data2 = resp2.json()
        self.assertEqual(data2["conversation_id"], conv_id)

    def test_chat_summary_question(self):
        resp = self.client.post(
            f"/api/reports/{self.report_id}/chat",
            json={"question": "Which results are outside the reference range?"}
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("answer", data)
        self.assertIn("CD 8", data["answer"])
        self.assertIn("26", data["answer"])
        self.assertIn("18", data["answer"])
        self.assertIn("6", data["answer"])


if __name__ == "__main__":
    unittest.main()
