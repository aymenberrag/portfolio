from app.extensions import db
from app.models.mixins import OrderableMixin, PublishableMixin, TimestampMixin


class Service(db.Model, TimestampMixin, OrderableMixin, PublishableMixin):
    __tablename__ = "services"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=False)
    icon_key = db.Column(db.String(60), nullable=True)

    def to_public_dict(self) -> dict:
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "iconKey": self.icon_key,
        }

    def to_admin_dict(self) -> dict:
        return {
            **self.to_public_dict(),
            "published": self.is_published,
            "featured": self.is_featured,
            "order": self.display_order,
        }
