from app.extensions import db
from app.models.mixins import OrderableMixin, PublishableMixin, TimestampMixin

PROFICIENCY_LEVELS = ("learning", "proficient", "advanced")


class Skill(db.Model, TimestampMixin, OrderableMixin, PublishableMixin):
    __tablename__ = "skills"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    category = db.Column(db.String(40), nullable=False, default="backend")
    # Icon key resolved to a real logo on the frontend via a lookup table
    # (react-icons' simple-icons set) — see frontend/src/lib/techIcons.ts.
    # Storing a key, not a URL, keeps this working even if the admin
    # types "postgres" instead of "postgresql".
    icon_key = db.Column(db.String(60), nullable=True)
    proficiency = db.Column(db.String(20), nullable=False, default="proficient")

    def to_public_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "category": self.category,
            "iconKey": self.icon_key,
            "level": self.proficiency,
        }

    def to_admin_dict(self) -> dict:
        return {
            **self.to_public_dict(),
            "published": self.is_published,
            "featured": self.is_featured,
            "order": self.display_order,
        }
