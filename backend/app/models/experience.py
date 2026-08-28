from app.extensions import db
from app.models.mixins import OrderableMixin, PublishableMixin, TimestampMixin


class Experience(db.Model, TimestampMixin, OrderableMixin, PublishableMixin):
    __tablename__ = "experiences"

    id = db.Column(db.Integer, primary_key=True)
    company = db.Column(db.String(120), nullable=False)
    position = db.Column(db.String(120), nullable=False)
    location = db.Column(db.String(120), nullable=True)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=True)
    is_current = db.Column(db.Boolean, nullable=False, default=False)
    description = db.Column(db.Text, nullable=True)
    technologies = db.Column(db.JSON, nullable=False, default=list)

    def to_public_dict(self) -> dict:
        return {
            "id": self.id,
            "company": self.company,
            "position": self.position,
            "location": self.location,
            "startDate": self.start_date.isoformat() if self.start_date else None,
            "endDate": self.end_date.isoformat() if self.end_date else None,
            "isCurrent": self.is_current,
            "description": self.description,
            "technologies": self.technologies or [],
        }

    def to_admin_dict(self) -> dict:
        return {
            **self.to_public_dict(),
            "published": self.is_published,
            "featured": self.is_featured,
            "order": self.display_order,
        }
