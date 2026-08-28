from marshmallow import Schema, fields, validate


class SiteSettingsSchema(Schema):
    site_title = fields.String(required=False, validate=validate.Length(max=160))
    site_description = fields.String(required=False, validate=validate.Length(max=300))
    contact_form_enabled = fields.Boolean(required=False)
    ai_assistant_enabled = fields.Boolean(required=False)


site_settings_schema = SiteSettingsSchema()
