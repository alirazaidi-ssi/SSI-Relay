from app.agents.gap_hunter import merge_gaps
from app.models.session import Gap


def test_merge_preserves_answered():
    existing = [
        Gap(
            id="gap_rag_backup",
            category="ownership",
            severity="high",
            title="old",
            description="old",
            status="resolved",
            answer="Sam is backup for RAG rebuilds.",
        )
    ]
    incoming = [
        Gap(
            id="gap_rag_backup",
            category="ownership",
            severity="medium",
            title="new title",
            description="new",
        )
    ]
    merged = merge_gaps(existing, incoming)
    assert merged[0].answer == "Sam is backup for RAG rebuilds."
    assert merged[0].status == "resolved"