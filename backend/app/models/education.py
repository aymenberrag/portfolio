from app.extensions import db
from app.models.mixins import OrderableMixin, PublishableMixin, TimestampMixin


class Education(db.Model, TimestampMixin, OrderableMixin, PublishableMixin):
    __tablename__ = "education"

    id = db.Column(db.Integer, primary_key=True)
    institution = db.Column(db.String(160), nullable=False)
    degree = db.Column(db.String(160), nullable=True)
    field_of_study = db.Column(db.String(160), nullable=True)
    start_date = db.Column(db.Date, nullable=True)
    end_date = db.Column(db.Date, nullable=True)
    description = db.Column(db.Text, nullable=True)

    def to_public_dict(self) -> dict:
        return {
            "id": self.id,
            "institution": self.institution,
            "degree": self.degree,
            "fieldOfStudy": self.field_of_study,
            "startDate": self.start_date.isoformat() if self.start_date else None,
            "endDate": self.end_date.isoformat() if self.end_date else None,
            "description": self.description,
        }

    def to_admin_dict(self) -> dict:
        return {
            **self.to_public_dict(),
            "published": self.is_published,
            "featured": self.is_featured,
            "order": self.display_order,
        }
