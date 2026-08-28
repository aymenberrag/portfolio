from app.extensions import db
from app.models.mixins import OrderableMixin, PublishableMixin, TimestampMixin


class SocialLink(db.Model, TimestampMixin, OrderableMixin, PublishableMixin):
    __tablename__ = "social_links"

    id = db.Column(db.Integer, primary_key=True)
    platform = db.Column(db.String(40), nullable=False)  # github, linkedin, email, x, instagram, other
    label = db.Column(db.String(80), nullable=False)
    url = db.Column(db.String(500), nullable=False)

    def to_public_dict(self) -> dict:
        return {"id": self.id, "platform": self.platform, "label": self.label, "url": self.url}

    def to_admin_dict(self) -> dict:
        return {
            **self.to_public_dict(),
            "published": self.is_published,
            "featured": self.is_featured,
            "order": self.display_order,
        }
