from datetime import datetime, timezone

from app.extensions import db
from app.models.contact_message import ContactMessage
from app.utils.errors import ApiError

MAX_PER_PAGE = 50
DEFAULT_PER_PAGE = 20


def list_messages(*, page: int = 1, per_page: int = DEFAULT_PER_PAGE, include_archived: bool = False):
    page = max(page, 1)
    per_page = min(max(per_page, 1), MAX_PER_PAGE)

    query = db.session.query(ContactMessage)
    if not include_archived:
        query = query.filter_by(is_archived=False)
    # Newest first, per spec.
    query = query.order_by(ContactMessage.created_at.desc())

    total = query.count()
    items = query.offset((page - 1) * per_page).limit(per_page).all()

    return {
        "items": items,
        "page": page,
        "perPage": per_page,
        "total": total,
        "totalPages": max(1, (total + per_page - 1) // per_page),
    }


def count_unread() -> int:
    return (
        db.session.query(ContactMessage)
        .filter_by(is_read=False, is_archived=False)
        .count()
    )


def get_message_or_404(message_id: int) -> ContactMessage:
    message = db.session.get(ContactMessage, message_id)
    if message is None:
        raise ApiError("Message not found.", status_code=404)
    return message


def get_and_mark_read(message_id: int) -> ContactMessage:
    """Opening a message marks it read — matches the spec's expected UX."""
    message = get_message_or_404(message_id)
    if not message.is_read:
        message.is_read = True
        db.session.commit()
    return message


def set_read_status(message_id: int, is_read: bool) -> ContactMessage:
    message = get_message_or_404(message_id)
    message.is_read = is_read
    db.session.commit()
    return message


def set_archived_status(message_id: int, is_archived: bool) -> ContactMessage:
    message = get_message_or_404(message_id)
    message.is_archived = is_archived
    db.session.commit()
    return message


def mark_replied(message_id: int) -> ContactMessage:
    message = get_message_or_404(message_id)
    message.is_replied = True
    message.replied_at = datetime.now(timezone.utc)
    db.session.commit()
    return message


def delete_message(message_id: int) -> None:
    message = get_message_or_404(message_id)
    db.session.delete(message)
    db.session.commit()
