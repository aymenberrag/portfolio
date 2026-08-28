from marshmallow import Schema, fields, validate


class SkillSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=1, max=80))
    category = fields.String(
        load_default="backend",
        validate=validate.OneOf(
            ["frontend", "backend", "data", "ai", "security", "infrastructure"]
        ),
    )
    icon_key = fields.String(required=False, allow_none=True, validate=validate.Length(max=60))
    proficiency = fields.String(
        load_default="proficient",
        validate=validate.OneOf(["learning", "proficient", "advanced"]),
    )
    is_published = fields.Boolean(load_default=True)
    is_featured = fields.Boolean(load_default=False)
    display_order = fields.Integer(load_default=0)


skill_schema = SkillSchema()
