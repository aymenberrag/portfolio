"""
Custom `flask` CLI commands.

Registered from create_app() only when the app is created via run.py, so
these never accidentally run as a side effect of importing the app in
tests or a WSGI server.
"""

import getpass
import os

import click
from flask import Flask

from app.extensions import db
from app.models.education import Education
from app.models.experience import Experience
from app.models.profile import Profile
from app.models.project import Project
from app.models.service import Service
from app.models.site_settings import SiteSettings
from app.models.skill import Skill
from app.models.social_link import SocialLink
from app.models.user import User
from app.utils.text import slugify


def register_cli(app: Flask) -> None:
    @app.cli.command("create-admin")
    @click.option("--email", default=None, help="Admin email. Prompted if omitted.")
    @click.option(
        "--password",
        default=None,
        help="Admin password. Prompted securely if omitted — never pass this on a shared shell history.",
    )
    def create_admin(email: str | None, password: str | None):
        """Create (or reset the password of) the single admin account."""
        email = (email or os.environ.get("ADMIN_EMAIL") or input("Admin email: ")).strip().lower()
        password = password or os.environ.get("ADMIN_PASSWORD") or getpass.getpass("Admin password: ")

        if len(password) < 12:
            raise click.ClickException("Password must be at least 12 characters.")

        user = db.session.query(User).filter_by(email=email).first()
        if user:
            user.set_password(password)
            db.session.commit()
            click.echo(f"Password updated for existing admin: {email}")
            return

        user = User(email=email)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        click.echo(f"Admin account created: {email}")

    @app.cli.command("seed-demo-content")
    def seed_demo_content():
        """
        Populate example Profile / Projects / Skills / Experience /
        Education / Services / Socials so the site isn't empty on first
        run. Idempotent-ish: skips a table if it already has rows, so
        re-running this after real content has been added won't clobber
        it.
        """
        if db.session.query(Project).count() == 0:
            db.session.add_all(
                [
                    Project(
                        title="Wellora",
                        slug=slugify("Wellora"),
                        description=(
                            "A patient-facing healthcare platform for scheduling, records, "
                            "and provider messaging, built on a Django REST API with "
                            "role-based access control."
                        ),
                        category="full-stack",
                        year=2025,
                        technologies=["React", "Django", "Django REST Framework", "PostgreSQL"],
                        features=[
                            "Role-based access for patients, providers, and admins",
                            "Appointment scheduling with conflict detection",
                            "Audit-logged record access for compliance",
                        ],
                        github_url="https://github.com/aymenberrag/wellora",
                        is_featured=True,
                        display_order=0,
                    ),
                    Project(
                        title="Sales Agent",
                        slug=slugify("Sales Agent"),
                        description=(
                            "An AI sales assistant that qualifies leads and drafts "
                            "follow-ups, with the LLM calls kept entirely server-side "
                            "behind a Flask API."
                        ),
                        category="ai",
                        year=2025,
                        technologies=["React", "Flask", "Python", "LLM API"],
                        features=[
                            "Server-side prompt orchestration — no API key ever reaches the browser",
                            "Structured lead-qualification output, not free-form chat",
                        ],
                        github_url="https://github.com/aymenberrag/sales-agent",
                        is_featured=True,
                        display_order=1,
                    ),
                    Project(
                        title="Inventra",
                        slug=slugify("Inventra"),
                        description="Inventory and stock-tracking tool for small teams.",
                        category="full-stack",
                        year=2024,
                        technologies=["React", "Flask", "Python", "SQLite"],
                        features=["CSV import/export", "Low-stock alerting"],
                        github_url="https://github.com/aymenberrag/inventra",
                        display_order=2,
                    ),
                    Project(
                        title="TaskFlow",
                        slug=slugify("TaskFlow"),
                        description="A JWT-authenticated task and project tracker with team boards.",
                        category="full-stack",
                        year=2024,
                        technologies=["React", "Flask", "SQLAlchemy", "JWT"],
                        features=["Rotating refresh tokens", "Per-board permissions"],
                        github_url="https://github.com/aymenberrag/taskflow",
                        display_order=3,
                    ),
                ]
            )
            click.echo("Seeded projects.")

        if db.session.query(Skill).count() == 0:
            skills = [
                ("React", "frontend", "react", "advanced"),
                ("TypeScript", "frontend", "typescript", "advanced"),
                ("Tailwind CSS", "frontend", "tailwindcss", "advanced"),
                ("Vite", "frontend", "vite", "proficient"),
                ("Python", "backend", "python", "advanced"),
                ("Flask", "backend", "flask", "advanced"),
                ("Django", "backend", "django", "proficient"),
                ("PostgreSQL", "data", "postgresql", "advanced"),
                ("SQLite", "data", "sqlite", "proficient"),
                ("Docker", "infrastructure", "docker", "proficient"),
                ("Git", "infrastructure", "git", "advanced"),
                ("GitHub", "infrastructure", "github", "advanced"),
                ("Linux", "infrastructure", "linux", "proficient"),
            ]
            db.session.add_all(
                Skill(name=n, category=c, icon_key=i, proficiency=p, display_order=idx)
                for idx, (n, c, i, p) in enumerate(skills)
            )
            click.echo("Seeded skills.")

        if db.session.query(Service).count() == 0:
            services = [
                ("Full-Stack Development", "React and Python end to end, from schema to shipped UI."),
                ("Backend Development", "Flask/Django APIs designed for real load and real security."),
                ("API Development", "REST APIs with validation, auth, and versioning built in."),
                ("AI Integration", "LLM features wired in behind a backend boundary, safely."),
                ("Database Architecture", "PostgreSQL schema design, migrations, and query tuning."),
            ]
            db.session.add_all(
                Service(title=t, description=d, display_order=idx)
                for idx, (t, d) in enumerate(services)
            )
            click.echo("Seeded services.")

        if db.session.query(SocialLink).count() == 0:
            db.session.add_all(
                [
                    SocialLink(platform="github", label="GitHub", url="https://github.com/aymenberrag", display_order=0),
                    SocialLink(platform="linkedin", label="LinkedIn", url="https://www.linkedin.com/in/aymenberrag", display_order=1),
                    SocialLink(platform="email", label="Email", url="mailto:contact@aymenberrag.dev", display_order=2),
                ]
            )
            click.echo("Seeded social links.")

        if db.session.query(Experience).count() == 0:
            from datetime import date

            db.session.add(
                Experience(
                    company="Freelance",
                    position="Full-Stack Developer",
                    location="Remote",
                    start_date=date(2024, 1, 1),
                    is_current=True,
                    description="Building full-stack web applications for clients across healthcare, sales, and inventory domains.",
                    technologies=["React", "Flask", "Django", "PostgreSQL"],
                    display_order=0,
                )
            )
            click.echo("Seeded experience.")

        if db.session.query(Education).count() == 0:
            click.echo("Skipped education seed — add your own via /admin.")

        profile = db.session.get(Profile, 1) or Profile(id=1)
        if not profile.name:
            profile.name = "Aymen Berrag"
            profile.title = "Full-Stack Developer & AI Developer"
            profile.introduction = "I build the system, not just the page."
            profile.about = (
                "Full-stack developer focused on React and Python. I design REST APIs, "
                "model data, secure the boundary between them, and ship the result."
            )
            profile.location = "Algeria"
            profile.email = "contact@aymenberrag.dev"
            profile.availability = "Open to full-stack & AI engineering roles"
            db.session.add(profile)
            click.echo("Seeded profile.")

        settings = db.session.get(SiteSettings, 1) or SiteSettings(id=1)
        if not settings.site_title:
            settings.site_title = "Aymen Berrag — Full-Stack Developer & AI Developer"
            settings.site_description = "React + Python full-stack engineering, designed and secured end to end."
            db.session.add(settings)
            click.echo("Seeded site settings.")

        db.session.commit()
        click.echo("Done.")
