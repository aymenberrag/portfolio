from datetime import datetime, timezone

from app.extensions import db


class ContactMessage(db.Model):
    __tablename__ = "contact_messages"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), nullable=False, index=True)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    # Retained for basic abuse triage — never returned to any client.
    ip_hash = db.Column(db.String(64), nullable=True, index=True)

    def to_public_dict(self) -> dict:
        """What's safe to hand back to the browser that submitted this."""
        return {"id": self.id, "received_at": self.created_at.isoformat()}
