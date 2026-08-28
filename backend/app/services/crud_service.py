from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.utils.errors import ApiError


def list_all(model, *, published_only: bool = False, order_field: str = "display_order"):
    query = db.session.query(model)
    if published_only and hasattr(model, "is_published"):
        query = query.filter_by(is_published=True)
    if hasattr(model, order_field):
        query = query.order_by(getattr(model, order_field).asc())
    return query.all()


def get_or_404(model, item_id: int):
    item = db.session.get(model, item_id)
    if item is None:
        raise ApiError(f"{model.__name__} not found.", status_code=404)
    return item


def create(model, data: dict):
    item = model(**data)
    db.session.add(item)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise ApiError("An item with that value already exists.", status_code=409)
    return item


def update(model, item_id: int, data: dict):
    item = get_or_404(model, item_id)
    for key, value in data.items():
        setattr(item, key, value)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        raise ApiError("An item with that value already exists.", status_code=409)
    return item


def delete(model, item_id: int) -> None:
    item = get_or_404(model, item_id)
    db.session.delete(item)
    db.session.commit()


def reorder(model, ordered_ids: list[int]) -> None:
    """
    Given the full list of ids in their new display order, rewrite
    display_order to match each id's position. Any id not belonging to
    this model raises rather than silently no-op'ing, since a stale
    frontend list is a real bug worth surfacing.
    """
    items = {item.id: item for item in db.session.query(model).filter(model.id.in_(ordered_ids))}
    if len(items) != len(ordered_ids):
        raise ApiError("Reorder list contains an unknown id.", status_code=400)
    for position, item_id in enumerate(ordered_ids):
        items[item_id].display_order = position
    db.session.commit()
