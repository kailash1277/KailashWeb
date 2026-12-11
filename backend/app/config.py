"""Centralized runtime configuration helpers for OORUM BLOOD backend."""

import os
import secrets
import warnings

AUTHORIZED_ADMIN_EMAIL = "kailashmahesh249@gmail.com"

_INSECURE_SECRET_PLACEHOLDERS = {
    "",
    "your_secret_key_here",
    "oorum_blood_development_secret_key_9f8e7d6c5b4a3120",
    "changeme",
    "secret",
}

_EPHEMERAL_FALLBACK_SECRET: str | None = None


def is_production() -> bool:
    env = os.getenv("ENVIRONMENT", os.getenv("ENV", "")).strip().lower()
    if env == "production":
        return True
    return any(
        os.getenv(flag)
        for flag in ("RENDER", "RAILWAY_ENVIRONMENT", "FLY_APP_NAME", "VERCEL", "K_SERVICE")
    )


def get_admin_email() -> str:
    configured = os.getenv("ADMIN_EMAIL", AUTHORIZED_ADMIN_EMAIL).strip().lower()
    if configured != AUTHORIZED_ADMIN_EMAIL:
        raise RuntimeError(
            f"ADMIN_EMAIL must match the single authorized administrator ({AUTHORIZED_ADMIN_EMAIL})."
        )
    return AUTHORIZED_ADMIN_EMAIL


def get_admin_password() -> str | None:
    pwd = os.getenv("ADMIN_PASSWORD")
    if pwd is None:
        return None
    if not pwd.strip():
        return None
    return pwd


def get_secret_key() -> str:
    global _EPHEMERAL_FALLBACK_SECRET
    secret = (os.getenv("SECRET_KEY") or "").strip()
    if secret in _INSECURE_SECRET_PLACEHOLDERS:
        if is_production():
            raise RuntimeError(
                "SECRET_KEY environment variable must be set to a strong random secret in production."
            )
        if _EPHEMERAL_FALLBACK_SECRET is None:
            warnings.warn(
                "SECRET_KEY is not set or uses an insecure placeholder; generating an ephemeral key for this process.",
                RuntimeWarning,
                stacklevel=2,
            )
            _EPHEMERAL_FALLBACK_SECRET = secrets.token_urlsafe(48)
        return _EPHEMERAL_FALLBACK_SECRET
    return secret
