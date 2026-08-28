def _create_project(client, auth_headers, **overrides):
    payload = {
        "title": "Test Project",
        "description": "A project created purely for testing the CRUD factory.",
        "category": "full-stack",
        "technologies": ["React", "Flask"],
        "features": ["Does a thing", "Does another thing"],
        "is_published": True,
        "is_featured": False,
    }
    payload.update(overrides)
    return client.post("/api/admin/projects", json=payload, headers=auth_headers)


def test_create_project_requires_auth(client):
    res = client.post("/api/admin/projects", json={"title": "x"})
    assert res.status_code == 401


def test_create_project_generates_slug(client, auth_headers):
    res = _create_project(client, auth_headers, title="My Cool Project")
    assert res.status_code == 201
    assert res.get_json()["slug"] == "my-cool-project"


def test_create_project_validates_required_fields(client, auth_headers):
    res = client.post("/api/admin/projects", json={}, headers=auth_headers)
    assert res.status_code == 400
    assert "fields" in res.get_json()


def test_full_crud_lifecycle(client, auth_headers):
    create_res = _create_project(client, auth_headers)
    assert create_res.status_code == 201
    project_id = create_res.get_json()["id"]

    get_res = client.get(f"/api/admin/projects/{project_id}", headers=auth_headers)
    assert get_res.status_code == 200
    assert get_res.get_json()["title"] == "Test Project"

    update_res = client.put(
        f"/api/admin/projects/{project_id}",
        json={"title": "Updated Title", "description": "Updated description text here."},
        headers=auth_headers,
    )
    assert update_res.status_code == 200
    assert update_res.get_json()["title"] == "Updated Title"

    delete_res = client.delete(f"/api/admin/projects/{project_id}", headers=auth_headers)
    assert delete_res.status_code == 204

    missing_res = client.get(f"/api/admin/projects/{project_id}", headers=auth_headers)
    assert missing_res.status_code == 404


def test_unpublished_project_hidden_from_public_endpoint(client, auth_headers):
    published = _create_project(client, auth_headers, title="Published One", is_published=True)
    draft = _create_project(client, auth_headers, title="Draft One", is_published=False)
    assert published.status_code == 201 and draft.status_code == 201

    public_res = client.get("/api/projects")
    assert public_res.status_code == 200
    titles = [p["title"] for p in public_res.get_json()]
    assert "Published One" in titles
    assert "Draft One" not in titles

    # But the admin list sees everything, published or not.
    admin_res = client.get("/api/admin/projects", headers=auth_headers)
    admin_titles = [p["title"] for p in admin_res.get_json()]
    assert "Published One" in admin_titles
    assert "Draft One" in admin_titles


def test_reorder_updates_display_order(client, auth_headers):
    first = _create_project(client, auth_headers, title="First").get_json()
    second = _create_project(client, auth_headers, title="Second").get_json()

    res = client.post(
        "/api/admin/projects/reorder",
        json={"orderedIds": [second["id"], first["id"]]},
        headers=auth_headers,
    )
    assert res.status_code == 200

    public_res = client.get("/api/projects")
    titles_in_order = [p["title"] for p in public_res.get_json()]
    assert titles_in_order == ["Second", "First"]


def test_duplicate_project_title_returns_409_not_500(client, auth_headers):
    first = _create_project(client, auth_headers, title="Duplicate Name")
    assert first.status_code == 201
    second = _create_project(client, auth_headers, title="Duplicate Name")
    assert second.status_code == 409


def test_html_in_project_description_stored_verbatim(client, auth_headers):
    payload_desc = "<img src=x onerror=alert(1)> a description with markup in it"
    res = _create_project(client, auth_headers, description=payload_desc)
    assert res.status_code == 201
    assert res.get_json()["description"] == payload_desc
