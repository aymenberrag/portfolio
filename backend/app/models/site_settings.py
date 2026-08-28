from app.extensions import db
from app.models.mixins import TimestampMixin


class SiteSettings(db.Model, TimestampMixin):
    __tablename__ = "site_settings"

    id = db.Column(db.Integer, primary_key=True)
    site_title = db.Column(db.String(160), nullable=False, default="")
    site_description = db.Column(db.String(300), nullable=False, default="")
    contact_form_enabled = db.Column(db.Boolean, nullable=False, default=True)
    ai_assistant_enabled = db.Column(db.Boolean, nullable=False, default=True)

    def to_public_dict(self) -> dict:
        return {
            "siteTitle": self.site_title,
            "siteDescription": self.site_description,
            "contactFormEnabled": self.contact_form_enabled,
            "aiAssistantEnabled": self.ai_assistant_enabled,
        }
