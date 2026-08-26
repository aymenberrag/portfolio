"""
AI service.

This is the one module allowed to import the Anthropic client and read
ANTHROPIC_API_KEY. Routes never touch the SDK or the key directly — they
call `answer_question()` and get a plain string back. That keeps the
credential-holding surface area to a single, auditable file.
"""

from flask import current_app

from app.utils.errors import ApiError

SYSTEM_PROMPT = """\
You answer short questions from recruiters and hiring managers about
Aymen Berrag, a full-stack developer who works in React/TypeScript on the
frontend and Python (Flask, Django) on the backend, with PostgreSQL and
SQLAlchemy for data, and experience wiring LLM APIs into products behind a
backend boundary so provider keys never reach the browser.

Answer in 2-4 sentences, in a direct, factual register. If a question
falls outside what you'd know about a developer's public profile (salary
expectations, personal life, opinions on third parties), say briefly that
it's not something you can speak to, and suggest using the contact form
instead.\
"""


def answer_question(question: str) -> str:
    api_key = current_app.config.get("ANTHROPIC_API_KEY")
    if not api_key:
        # Fails as a clean 503, not a crash — lets the rest of the site
        # keep working if the AI feature isn't configured in this env.
        raise ApiError("The AI assistant isn't configured right now.", status_code=503)

    # Imported lazily so the module (and therefore the app) can still be
    # imported/tested without the `anthropic` package's own import cost
    # on every request path that doesn't need it.
    import anthropic

    client = anthropic.Anthropic(api_key=api_key)

    try:
        response = client.messages.create(
            model=current_app.config.get("ANTHROPIC_MODEL", "claude-sonnet-4-6"),
            max_tokens=300,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": question}],
        )
    except anthropic.APIError as exc:
        current_app.logger.error("AI provider request failed: %s", exc)
        raise ApiError("The AI assistant is temporarily unavailable.", status_code=502)

    text_blocks = [block.text for block in response.content if block.type == "text"]
    return "\n".join(text_blocks).strip() or "I don't have a good answer for that one."
