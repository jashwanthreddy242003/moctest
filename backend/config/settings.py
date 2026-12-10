import os
from pathlib import Path

import dj_database_url
from dotenv import load_dotenv
from django.core.exceptions import ImproperlyConfigured


BASE_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BASE_DIR.parent
load_dotenv(PROJECT_ROOT / ".env")

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "").strip()
if len(SECRET_KEY) < 32 or SECRET_KEY.lower().startswith("replace-"):
    raise ImproperlyConfigured("Set DJANGO_SECRET_KEY to a private random value of at least 32 characters.")

DEBUG = os.getenv("DJANGO_DEBUG", "false").lower() == "true"
if not DEBUG and not os.getenv("DJANGO_ALLOWED_HOSTS", "").strip():
    raise ImproperlyConfigured("Set DJANGO_ALLOWED_HOSTS explicitly when DEBUG is disabled.")

ALLOWED_HOSTS = [
    host.strip()
    for host in os.getenv("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
    if host.strip()
]
if not DEBUG and ("*" in ALLOWED_HOSTS or not ALLOWED_HOSTS):
    raise ImproperlyConfigured("Production DJANGO_ALLOWED_HOSTS must be a non-empty explicit host allowlist.")
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
if not DEBUG and not DATABASE_URL and (
    not os.getenv("MYSQL_USER", "").strip()
    or not os.getenv("MYSQL_PASSWORD", "").strip()
    or not os.getenv("MYSQL_DATABASE", "").strip()
):
    raise ImproperlyConfigured(
        "Set DATABASE_URL or production MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE."
    )

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "api",
   
  
    #our projects apps
    
    'users',
    'subjects',
    'questions',
    'results',
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
APPEND_SLASH = False
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

if DATABASE_URL:
    DATABASES = {
        "default": dj_database_url.parse(
            DATABASE_URL,
            conn_max_age=60,
            ssl_require=not DEBUG,
        )
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.mysql",
            "NAME": os.getenv("MYSQL_DATABASE", "mocktest_platform"),
            "USER": os.getenv("MYSQL_USER", "root"),
            "PASSWORD": os.getenv("MYSQL_PASSWORD", ""),
            "HOST": os.getenv("MYSQL_HOST", "localhost"),
            "PORT": os.getenv("MYSQL_PORT", "3306"),
            "OPTIONS": {"charset": "utf8mb4"},
            "CONN_MAX_AGE": 60,
        }
    }

default_origins = "http://localhost:5173,http://127.0.0.1:5173" if DEBUG else ""
configured_origins = os.getenv("CORS_ALLOWED_ORIGINS", default_origins)
if not DEBUG and not configured_origins.strip():
    raise ImproperlyConfigured("Set CORS_ALLOWED_ORIGINS explicitly when DEBUG is disabled.")
CORS_ALLOWED_ORIGINS = [
    origin.strip()
    for origin in configured_origins.split(",")
    if origin.strip()
]
CORS_ALLOW_CREDENTIALS = True
if "*" in CORS_ALLOWED_ORIGINS or (
    not DEBUG and any("localhost" in origin or "127.0.0.1" in origin for origin in CORS_ALLOWED_ORIGINS)
):
    raise ImproperlyConfigured("CORS_ALLOWED_ORIGINS must contain only explicit allowed origins.")
CSRF_TRUSTED_ORIGINS = [
    "https://moctest.pages.dev",
    ]
SESSION_COOKIE_SECURE = not DEBUG
CSRF_COOKIE_SECURE = not DEBUG
SESSION_COOKIE_HTTPONLY = True
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "UNAUTHENTICATED_USER": None,
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
USE_TZ = True
TIME_ZONE = "UTC"
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}
