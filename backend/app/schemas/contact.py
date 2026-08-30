from marshmallow import Schema, fields, validate, validates, ValidationError


class ContactSchema(Schema):
    name = fields.String(
        required=True,
        validate=validate.Length(min=2, max=120),
    )
    email = fields.Email(required=True, validate=validate.Length(max=255))
    subject = fields.String(
        required=False,
        load_default="",
        validate=validate.Length(max=200),
    )
    message = fields.String(
        required=True,
        validate=validate.Length(min=10, max=4000),
    )
    # Honeypot: real users never see or fill this field (hidden off-screen
    # client-side). Anything non-empty here means a bot filled the form
    # blind — validated but never persisted as a real message.
    company_website = fields.String(required=False, load_default="")

    @validates("message")
    def reject_control_characters(self, value: str, **kwargs):
        if any(ord(ch) < 9 for ch in value):
            raise ValidationError("Message contains invalid characters.")


contact_schema = ContactSchema()
