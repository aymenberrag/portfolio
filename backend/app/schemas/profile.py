from marshmallow import Schema, fields, validate


class ProfileSchema(Schema):
    name = fields.String(required=False, validate=validate.Length(max=120))
    title = fields.String(required=False, validate=validate.Length(max=160))
    introduction = fields.String(required=False, validate=validate.Length(max=2000))
    about = fields.String(required=False, validate=validate.Length(max=8000))
    profile_image_url = fields.String(required=False, allow_none=True, validate=validate.Length(max=500))
    location = fields.String(required=False, allow_none=True, validate=validate.Length(max=120))
    email = fields.Email(required=False, allow_none=True, validate=validate.Length(max=255))
    resume_url = fields.String(required=False, allow_none=True, validate=validate.Length(max=500))
    availability = fields.String(required=False, allow_none=True, validate=validate.Length(max=160))


profile_schema = ProfileSchema()
