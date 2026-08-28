from marshmallow import Schema, fields, validate


class EducationSchema(Schema):
    institution = fields.String(required=True, validate=validate.Length(min=1, max=160))
    degree = fields.String(required=False, allow_none=True, validate=validate.Length(max=160))
    field_of_study = fields.String(required=False, allow_none=True, validate=validate.Length(max=160))
    start_date = fields.Date(required=False, allow_none=True)
    end_date = fields.Date(required=False, allow_none=True)
    description = fields.String(required=False, allow_none=True, validate=validate.Length(max=2000))
    is_published = fields.Boolean(load_default=True)
    is_featured = fields.Boolean(load_default=False)
    display_order = fields.Integer(load_default=0)


education_schema = EducationSchema()
