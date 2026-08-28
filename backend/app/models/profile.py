from app.extensions import db
from app.models.mixins import TimestampMixin


class Profile(db.Model, TimestampMixin):
    """
    A deliberate singleton: exactly one row, always id=1. Enforced at the
    service layer (get_or_create) rather than a DB constraint, since
    SQLAlchemy/SQLite makes a true single-row constraint awkward and the
    admin UI never exposes a way to create a second one anyway.
    """

    __tablename__ = "profile"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, default="")
    title = db.Column(db.String(160), nullable=False, default="")
    introduction = db.Column(db.Text, nullable=False, default="")
    about = db.Column(db.Text, nullable=False, default="")
    profile_image_url = db.Column(db.String(500), nullable=True)
    location = db.Column(db.String(120), nullable=True)
    email = db.Column(db.String(255), nullable=True)
    resume_url = db.Column(db.String(500), nullable=True)
    availability = db.Column(db.String(160), nullable=True)

    def to_public_dict(self) -> dict:
        return {
            "name": self.name,
            "title": self.title,
            "introduction": self.introduction,
            "about": self.about,
            "profileImageUrl": self.profile_image_url,
            "location": self.location,
            "email": self.email,
            "resumeUrl": self.resume_url,
            "availability": self.availability,
        }
