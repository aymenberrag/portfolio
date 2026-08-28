from marshmallow import Schema, fields, validate, post_load

from app.utils.text import slugify


class ProjectSchema(Schema):
    title = fields.String(required=True, validate=validate.Length(min=2, max=120))
    description = fields.String(required=True, validate=validate.Length(min=10, max=4000))
    category = fields.String(
        load_default="full-stack",
        validate=validate.OneOf(["full-stack", "ai", "backend", "frontend"]),
    )
    year = fields.Integer(required=False, allow_none=True, validate=validate.Range(min=2000, max=2100))
    technologies = fields.List(fields.String(validate=validate.Length(max=40)), load_default=list)
    features = fields.List(fields.String(validate=validate.Length(max=200)), load_default=list)
    images = fields.List(fields.Url(require_tld=False), load_default=list)
    github_url = fields.Url(required=False, allow_none=True, require_tld=False)
    live_url = fields.Url(required=False, allow_none=True, require_tld=False)
    is_published = fields.Boolean(load_default=True)
    is_featured = fields.Boolean(load_default=False)
    display_order = fields.Integer(load_default=0)

    @post_load
    def add_slug(self, data, **kwargs):
        if "title" in data:
            data["slug"] = slugify(data["title"])
        return data


project_schema = ProjectSchema()
