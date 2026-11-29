from app.scenarios.loader import get_scenario, load_scenario_artifacts, list_scenarios


def test_hamza_scenario_registered():
    ids = {s.id for s in list_scenarios()}
    assert "ssi_hamza_shafique" in ids


def test_hamza_artifacts_load():
    meta = get_scenario("ssi_hamza_shafique")
    assert meta is not None
    assert "Flywheel" in meta.departing_role
    arts = load_scenario_artifacts("ssi_hamza_shafique")
    assert "org_context.md" in arts
    assert "artifact_04_teams_transcript_pipeline_review.md" in arts
    assert len(arts) >= 8
    assert "Hamza" in arts["org_context.md"]
    assert "ADF" in arts["artifact_02_partial_runbook_dbt_adf.md"]