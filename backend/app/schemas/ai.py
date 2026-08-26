from marshmallow import Schema, fields, validate


class AskSchema(Schema):
    question = fields.String(
        required=True,
        validate=validate.Length(min=3, max=500),
    )


ask_schema = AskSchema()
