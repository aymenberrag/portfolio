from marshmallow import Schema, fields, validate


class SocialLinkSchema(Schema):
    platform = fields.String(
        load_default="other",
        validate=validate.OneOf(["github", "linkedin", "email", "x", "instagram", "other"]),
    )
    label = fields.String(required=True, validate=validate.Length(min=1, max=80))
    url = fields.String(required=True, validate=validate.Length(min=3, max=500))
    is_published = fields.Boolean(load_default=True)
    is_featured = fields.Boolean(load_default=False)
    display_order = fields.Integer(load_default=0)


social_link_schema = SocialLinkSchema()
