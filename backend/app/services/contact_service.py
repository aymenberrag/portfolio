import hashlib

from app.extensions import db
from app.models.contact_message import ContactMessage


def _hash_ip(ip: str | None) -> str | None:
    """
    One-way hash so we can rate-limit / spot abuse patterns without
    storing a reversible IP address alongside a name and email.
    """
    if not ip:
        return None
    return hashlib.sha256(ip.encode("utf-8")).hexdigest()


def save_contact_message(
    *, name: str, email: str, subject: str, message: str, ip: str | None
) -> ContactMessage:
    record = ContactMessage(
        name=name.strip(),
        email=email.strip().lower(),
        subject=subject.strip(),
        message=message.strip(),
        ip_hash=_hash_ip(ip),
    )
    db.session.add(record)
    db.session.commit()
    return record
