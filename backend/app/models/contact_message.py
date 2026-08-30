from datetime import datetime, timezone

from app.extensions import db


class ContactMessage(db.Model):
    __tablename__ = "contact_messages"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), nullable=False, index=True)
    subject = db.Column(db.String(200), nullable=False, default="")
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )

    is_read = db.Column(db.Boolean, nullable=False, default=False, index=True)
    is_replied = db.Column(db.Boolean, nullable=False, default=False)
    replied_at = db.Column(db.DateTime(timezone=True), nullable=True)
    is_archived = db.Column(db.Boolean, nullable=False, default=False, index=True)

    # Retained for basic abuse triage — never returned to any client.
    ip_hash = db.Column(db.String(64), nullable=True, index=True)

    def to_public_dict(self) -> dict:
        """What's safe to hand back to the browser that submitted this."""
        return {"id": self.id, "received_at": self.created_at.isoformat()}

    def to_admin_summary_dict(self) -> dict:
        """Inbox row — no full message body, keeps the list response light."""
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "subject": self.subject,
            "preview": (self.message[:120] + "…") if len(self.message) > 120 else self.message,
            "createdAt": self.created_at.isoformat(),
            "isRead": self.is_read,
            "isReplied": self.is_replied,
            "isArchived": self.is_archived,
        }

    def to_admin_detail_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "subject": self.subject,
            "message": self.message,
            "createdAt": self.created_at.isoformat(),
            "isRead": self.is_read,
            "isReplied": self.is_replied,
            "repliedAt": self.replied_at.isoformat() if self.replied_at else None,
            "isArchived": self.is_archived,
        }
