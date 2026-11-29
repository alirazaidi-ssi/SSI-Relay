from threading import Lock

from app.models.session import Session

_lock = Lock()
_sessions: dict[str, Session] = {}


def create_session(session: Session) -> Session:
    with _lock:
        _sessions[session.session_id] = session.model_copy(deep=True)
        return session


def get_session(session_id: str) -> Session | None:
    with _lock:
        stored = _sessions.get(session_id)
        if stored is None:
            return None
        return stored.model_copy(deep=True)


def save_session(session: Session) -> Session:
    with _lock:
        _sessions[session.session_id] = session.model_copy(deep=True)
        return session


def delete_session(session_id: str) -> bool:
    with _lock:
        return _sessions.pop(session_id, None) is not None