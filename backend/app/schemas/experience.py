from marshmallow import Schema, fields, validate, validates_schema, ValidationError


class ExperienceSchema(Schema):
    company = fields.String(required=True, validate=validate.Length(min=1, max=120))
    position = fields.String(required=True, validate=validate.Length(min=1, max=120))
    location = fields.String(required=False, allow_none=True, validate=validate.Length(max=120))
    start_date = fields.Date(required=True)
    end_date = fields.Date(required=False, allow_none=True)
    is_current = fields.Boolean(load_default=False)
    description = fields.String(required=False, allow_none=True, validate=validate.Length(max=4000))
    technologies = fields.List(fields.String(validate=validate.Length(max=40)), load_default=list)
    is_published = fields.Boolean(load_default=True)
    is_featured = fields.Boolean(load_default=False)
    display_order = fields.Integer(load_default=0)

    @validates_schema
    def check_date_order(self, data, **kwargs):
        start = data.get("start_date")
        end = data.get("end_date")
        if start and end and end < start:
            raise ValidationError("end_date cannot be before start_date.", field_name="end_date")


experience_schema = ExperienceSchema()
