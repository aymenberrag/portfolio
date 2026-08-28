from app.extensions import db


def get_singleton(model):
    """
    Every singleton model always has exactly row id=1. Created lazily on
    first access so a fresh database doesn't need a special seed step
    just to make GET /api/profile return something sane.
    """
    instance = db.session.get(model, 1)
    if instance is None:
        instance = model(id=1)
        db.session.add(instance)
        db.session.commit()
    return instance


def update_singleton(model, data: dict):
    instance = get_singleton(model)
    for key, value in data.items():
        setattr(instance, key, value)
    db.session.commit()
    return instance
