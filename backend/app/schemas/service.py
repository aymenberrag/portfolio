from marshmallow import Schema, fields, validate


class ServiceSchema(Schema):
    title = fields.String(required=True, validate=validate.Length(min=1, max=120))
    description = fields.String(required=True, validate=validate.Length(min=1, max=2000))
    icon_key = fields.String(required=False, allow_none=True, validate=validate.Length(max=60))
    is_published = fields.Boolean(load_default=True)
    is_featured = fields.Boolean(load_default=False)
    display_order = fields.Integer(load_default=0)


service_schema = ServiceSchema()
