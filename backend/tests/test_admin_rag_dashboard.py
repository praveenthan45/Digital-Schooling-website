"""Comprehensive tests for the RBAC-protected Admin Knowledge Management API & workflows."""

from pathlib import Path
from fastapi.testclient import TestClient
import pytest

from app.admin.service import AdminKnowledgeService
from app.api.dependencies import get_admin_knowledge_service, get_memory_service, get_vector_store
from app.core.auth import create_access_token
from app.core.config import Settings, get_settings
from app.db.session import create_db_engine, create_session_factory
from app.main import app
from app.memory.service import ConversationMemoryService
from app.rag.embeddings import MultilingualEmbeddingService
from app.rag.vector_store import PersistentChromaStore

SECRET = "admin-rag-test-jwt-secret-key-32-chars"


def _setup_admin_client(tmp_path: Path):
    db_url = f"sqlite:///{(tmp_path / 'admin_test.db').as_posix()}"
    engine = create_db_engine(db_url)
    sf = create_session_factory(engine)
    settings = Settings(
        app_env="test",
        database_url=db_url,
        auth_jwt_secret=SECRET,
        rag_embedding_provider="local_multilingual",
        admin_max_upload_bytes=1024 * 1024,
        rag_min_relevance_score=0.15,
    )
    chroma = PersistentChromaStore(
        persist_dir=tmp_path / "chroma",
        collection_name="admin_test_col",
        embedding_service=MultilingualEmbeddingService(settings),
    )
    memory = ConversationMemoryService(session_factory=sf)
    docs_dir = tmp_path / "approved_docs"
    docs_dir.mkdir(exist_ok=True)
    (docs_dir / "approved.txt").write_text(
        "KalviNet Academy Samacheer Kalvi live classes run in IST morning sessions.",
        encoding="utf-8",
    )
    admin_svc = AdminKnowledgeService(
        settings=settings,
        session_factory=sf,
        vector_store=chroma,
        source_root=tmp_path,
        approved_docs_dir=docs_dir,
    )

    app.dependency_overrides[get_settings] = lambda: settings
    app.dependency_overrides[get_memory_service] = lambda: memory
    app.dependency_overrides[get_vector_store] = lambda: chroma
    app.dependency_overrides[get_admin_knowledge_service] = lambda: admin_svc

    admin_hdr = {"Authorization": f"Bearer {create_access_token('admin-01', secret=SECRET, role='admin')}"}
    student_hdr = {"Authorization": f"Bearer {create_access_token('stu-01', secret=SECRET, role='student')}"}
    return TestClient(app), admin_hdr, student_hdr, chroma, admin_svc, memory


@pytest.fixture(autouse=True)
def cleanup():
    yield
    app.dependency_overrides.clear()


def test_rbac_blocks_unauthenticated_and_non_admin_users(tmp_path: Path):
    client, admin_hdr, student_hdr, _chroma, _svc, _mem = _setup_admin_client(tmp_path)

    # Unauthenticated -> 401
    assert client.get("/api/admin/rag/overview").status_code == 401
    assert client.post("/api/admin/rag/sync", json={"reset": False}).status_code == 401

    # Authenticated student -> 403 Forbidden
    assert client.get("/api/admin/rag/overview", headers=student_hdr).status_code == 403
    assert client.get("/api/admin/rag/documents", headers=student_hdr).status_code == 403
    assert client.get("/api/admin/rag/audit-logs", headers=student_hdr).status_code == 403

    # Authorized admin -> 200 OK
    ov = client.get("/api/admin/rag/overview", headers=admin_hdr)
    assert ov.status_code == 200
    assert "total_chunks" in ov.json()


def test_upload_validation_rejects_bad_types_and_fake_pdf(tmp_path: Path):
    client, admin_hdr, _stu, _chroma, _svc, _mem = _setup_admin_client(tmp_path)

    # Disallowed extension (.exe)
    bad_ext = client.post(
        "/api/admin/rag/documents/upload",
        files={"file": ("malware.exe", b"MZbinary", "application/octet-stream")},
        headers=admin_hdr,
    )
    assert bad_ext.status_code == 400
    assert bad_ext.json()["code"] == "unsupported_file_type"

    # Fake PDF missing %PDF- magic bytes
    fake_pdf = client.post(
        "/api/admin/rag/documents/upload",
        files={"file": ("notice.pdf", b"not a real pdf file at all", "application/pdf")},
        headers=admin_hdr,
    )
    assert fake_pdf.status_code == 400
    assert fake_pdf.json()["code"] == "invalid_pdf_signature"

    # Valid UTF-8 text upload with secret redacted automatically
    ok_txt = client.post(
        "/api/admin/rag/documents/upload",
        files={
            "file": (
                "holiday_notice.txt",
                b"KalviNet Academy Pongal Tamil literary week begins on January 14, 2027. ID 1234 5678 9012.",
                "text/plain",
            )
        },
        data={"category": "student_life"},
        headers=admin_hdr,
    )
    assert ok_txt.status_code == 201
    doc_id = ok_txt.json()["document_id"]
    assert ok_txt.json()["status"] == "draft"

    preview = client.get(f"/api/admin/rag/documents/{doc_id}/preview", headers=admin_hdr)
    assert preview.status_code == 200
    assert "1234 5678 9012" not in preview.json()["extracted_content"]
    assert "[REDACTED_ID]" in preview.json()["extracted_content"]


def test_mandatory_approval_publish_reindex_and_delete_workflow(tmp_path: Path):
    client, admin_hdr, _stu, chroma, _svc, _mem = _setup_admin_client(tmp_path)

    # Create draft document
    created = client.post(
        "/api/admin/rag/documents",
        json={
            "title": "Robotics Club Schedule",
            "content": "Weekend robotics club sessions run on Saturdays from 10 AM to 12 PM IST for Classes 6 to 10.",
            "url": "/student-life",
            "category": "student_life",
        },
        headers=admin_hdr,
    )
    assert created.status_code == 201
    doc_id = created.json()["document_id"]
    assert created.json()["status"] == "draft"
    assert chroma.count() == 0  # Draft MUST NOT be in public ChromaDB yet!

    # Direct publish before approval -> 409 Conflict
    premature = client.post(f"/api/admin/rag/documents/{doc_id}/publish", headers=admin_hdr)
    assert premature.status_code == 409
    assert premature.json()["code"] == "approval_required"

    # Edit metadata
    edited = client.patch(
        f"/api/admin/rag/documents/{doc_id}",
        json={"section": "STEM Clubs"},
        headers=admin_hdr,
    )
    assert edited.status_code == 200
    assert edited.json()["section"] == "STEM Clubs"

    # Approve -> still NOT published into ChromaDB
    approved = client.post(f"/api/admin/rag/documents/{doc_id}/approve", headers=admin_hdr)
    assert approved.status_code == 200
    assert approved.json()["status"] == "approved"
    assert chroma.count() == 0

    # Publish -> NOW indexed into ChromaDB
    published = client.post(f"/api/admin/rag/documents/{doc_id}/publish", headers=admin_hdr)
    assert published.status_code == 200
    assert published.json()["status"] == "published"
    assert published.json()["chunk_count"] >= 1
    assert chroma.count() >= 1

    # Test query playground retrieves it with relevance score
    tq = client.post(
        "/api/admin/rag/test-query",
        json={"query": "When does the robotics club meet?", "top_k": 3},
        headers=admin_hdr,
    )
    assert tq.status_code == 200
    assert len(tq.json()["hits"]) >= 1
    assert tq.json()["hits"][0]["metadata"]["document_id"] == doc_id

    # Re-index
    reindexed = client.post(f"/api/admin/rag/documents/{doc_id}/reindex", headers=admin_hdr)
    assert reindexed.status_code == 200

    # Delete removes both DB row and ChromaDB chunks
    deleted = client.delete(f"/api/admin/rag/documents/{doc_id}", headers=admin_hdr)
    assert deleted.status_code == 200
    assert chroma.count() == 0

    # Audit log recorded every mutation
    actions = [entry["action"] for entry in client.get("/api/admin/rag/audit-logs", headers=admin_hdr).json()]
    for expected in ("create", "edit_metadata", "approve", "publish", "reindex", "delete"):
        assert expected in actions


def test_faq_sync_unanswered_and_redacted_feedback(tmp_path: Path):
    client, admin_hdr, _stu, chroma, admin_svc, memory = _setup_admin_client(tmp_path)

    # Create FAQ -> starts draft
    faq = client.post(
        "/api/admin/rag/faqs",
        json={
            "question": "Is Tamil the primary teaching language?",
            "answer": "Yes, concepts are taught in Tamil paired with English STEM terms.",
        },
        headers=admin_hdr,
    )
    assert faq.status_code == 201
    assert faq.json()["source_type"] == "faq"
    assert len(client.get("/api/admin/rag/faqs", headers=admin_hdr).json()) == 1

    # Trigger sync
    sync_r = client.post("/api/admin/rag/sync", json={"reset": False}, headers=admin_hdr)
    assert sync_r.status_code == 200
    assert sync_r.json()["status"] == "completed"
    assert chroma.count() >= 1

    # Record & review redacted unanswered question
    admin_svc.record_unanswered(
        question="Does hostel exist? Aadhaar 1234 5678 9012",
        intent="SCHOOL_INFORMATION",
        language="english",
    )
    uq_list = client.get("/api/admin/rag/unanswered", headers=admin_hdr).json()
    assert len(uq_list) == 1
    assert "1234 5678 9012" not in uq_list[0]["question"]
    assert "[REDACTED_ID]" in uq_list[0]["question"]

    res = client.patch(
        f"/api/admin/rag/unanswered/{uq_list[0]['id']}",
        json={"resolution_note": "Added to roadmap"},
        headers=admin_hdr,
    )
    assert res.status_code == 200
    assert res.json()["resolved"] is True

    # Redacted feedback check
    conv = memory.create(title="Test", owner_user_id="stu-01")
    memory.add_feedback(
        conversation_id=conv["conversation_id"],
        message_id="msg-1",
        rating="down",
        comment="Check my card 1234 5678 9012 please",
        owner_user_id="stu-01",
    )
    fb_list = client.get("/api/admin/rag/feedback", headers=admin_hdr).json()
    assert len(fb_list) == 1
    assert "1234 5678 9012" not in fb_list[0]["comment_redacted"]
    assert "[REDACTED_ID]" in fb_list[0]["comment_redacted"]


def test_live_fee_update_immediately_reindexes_and_outranks_stale_faq(tmp_path: Path):
    client, admin_hdr, student_hdr, chroma, _svc, _mem = _setup_admin_client(tmp_path)

    # Non-admin blocked
    fee_payload = {
        "fees": [
            {"bandId": "foundation", "label": "Foundation (LKG & UKG)", "annualFee": 15500, "termFee": 5400, "kitFee": 1500},
            {"bandId": "primary", "label": "Primary (Classes 1 - 5)", "annualFee": 19500, "termFee": 6800, "kitFee": 1800},
        ]
    }
    assert client.put("/api/admin/rag/fees", json=fee_payload, headers=student_hdr).status_code == 403

    # Seed a stale FAQ mentioning old fees
    stale = client.post(
        "/api/admin/rag/faqs",
        json={"question": "Old annual fees in INR", "answer": "Old fee Rs. 24,000 for LKG."},
        headers=admin_hdr,
    ).json()
    client.post(f"/api/admin/rag/documents/{stale['document_id']}/approve", headers=admin_hdr)
    client.post(f"/api/admin/rag/documents/{stale['document_id']}/publish", headers=admin_hdr)

    # Admin saves live updated fees -> immediately indexed in ChromaDB!
    upd = client.put("/api/admin/rag/fees", json=fee_payload, headers=admin_hdr)
    assert upd.status_code == 200
    assert upd.json()["chunks_indexed"] >= 1
    assert chroma.count() >= 2

    # Query MUST return the new authoritative live fee schedule FIRST (Rs. 15,500)
    tq = client.post(
        "/api/admin/rag/test-query",
        json={"query": "What is the annual tuition fee for LKG?", "top_k": 3},
        headers=admin_hdr,
    )
    assert tq.status_code == 200
    top_hit = tq.json()["hits"][0]
    assert top_hit["metadata"]["document_id"] == "school-live-fee-schedule"
    assert "15,500" in top_hit["content"]
    assert "19,500" in top_hit["content"]

    # Second update replaces old live chunk cleanly (no stale Rs. 15,500 remaining!)
    fee_payload["fees"][0]["annualFee"] = 16000
    client.put("/api/admin/rag/fees", json=fee_payload, headers=admin_hdr)
    tq2 = client.post(
        "/api/admin/rag/test-query",
        json={"query": "What is the LKG fee?", "top_k": 2},
        headers=admin_hdr,
    )
    assert "16,000" in tq2.json()["hits"][0]["content"]
    assert "15,500" not in tq2.json()["hits"][0]["content"]
