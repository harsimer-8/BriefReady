import sys
import types

import pytest

from app.services import gemini


def fake_sdk(monkeypatch, reply):
    class Client:
        def __init__(self, **kwargs):
            self.models = self

        def generate_content(self, **kwargs):
            if isinstance(reply, Exception):
                raise reply
            return types.SimpleNamespace(text=reply)

    genai = types.ModuleType("google.genai")
    genai.Client = Client
    genai.types = types.SimpleNamespace(HttpOptions=lambda **kwargs: None)
    google = types.ModuleType("google")
    google.genai = genai
    monkeypatch.setitem(sys.modules, "google", google)
    monkeypatch.setitem(sys.modules, "google.genai", genai)
    monkeypatch.setenv("GEMINI_API_KEY", "test-only")


@pytest.mark.parametrize("reply", ["not json", "{}", "", None, RuntimeError("503")])
def test_bad_replies_become_gemini_error(monkeypatch, reply):
    fake_sdk(monkeypatch, reply)
    with pytest.raises(gemini.GeminiError):
        gemini.generate_draft("A website")


def test_missing_key(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    with pytest.raises(gemini.NotConfigured):
        gemini.generate_draft("A website")
