from datetime import datetime, timezone

from app.extensions import db


class TimestampMixin:
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


class OrderableMixin:
    # Lower sorts first. Nullable-safe default of 0 so existing rows from
    # a future migration don't need a backfill to sort sensibly.
    display_order = db.Column(db.Integer, nullable=False, default=0)


class PublishableMixin:
    is_published = db.Column(db.Boolean, nullable=False, default=True)
    is_featured = db.Column(db.Boolean, nullable=False, default=False)
