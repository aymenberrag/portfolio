from app.extensions import db
from app.models.mixins import OrderableMixin, PublishableMixin, TimestampMixin


class Project(db.Model, TimestampMixin, OrderableMixin, PublishableMixin):
    __tablename__ = "projects"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    slug = db.Column(db.String(140), nullable=False, unique=True, index=True)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(40), nullable=False, default="full-stack")
    year = db.Column(db.Integer, nullable=True)

    # Stored as JSON arrays rather than separate join tables — these are
    # small, admin-curated lists with no independent identity of their
    # own (a "technology" here is just a display label, not a normalized
    # entity queried elsewhere), so a join table would add ceremony
    # without adding real query power.
    technologies = db.Column(db.JSON, nullable=False, default=list)
    features = db.Column(db.JSON, nullable=False, default=list)
    images = db.Column(db.JSON, nullable=False, default=list)

    github_url = db.Column(db.String(500), nullable=True)
    live_url = db.Column(db.String(500), nullable=True)

    def to_public_dict(self) -> dict:
        return {
            "id": self.id,
            "slug": self.slug,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "year": self.year,
            "technologies": self.technologies or [],
            "features": self.features or [],
            "images": self.images or [],
            "githubUrl": self.github_url,
            "liveUrl": self.live_url,
            "featured": self.is_featured,
            "priority": self.display_order,
        }

    def to_admin_dict(self) -> dict:
        return {
            **self.to_public_dict(),
            "published": self.is_published,
            "createdAt": self.created_at.isoformat(),
            "updatedAt": self.updated_at.isoformat(),
        }
