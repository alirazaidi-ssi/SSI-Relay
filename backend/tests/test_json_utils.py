import pytest

from app.llm.json_utils import extract_json_object


def test_extract_json_plain():
    data = extract_json_object('{"summary": "ok", "nodes": []}')
    assert data["summary"] == "ok"


def test_extract_json_fence():
    text = 'Here is output:\n```json\n{"summary": "x", "gaps": []}\n```'
    data = extract_json_object(text)
    assert data["summary"] == "x"


def test_extract_json_empty_raises():
    with pytest.raises(ValueError):
        extract_json_object("   ")


def test_extract_json_trailing_comma():
    data = extract_json_object('{"summary": "ok", "nodes": [], "edges": [],}')
    assert data["summary"] == "ok"