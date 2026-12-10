from dataclasses import dataclass

from django.db import connection
from django.middleware.csrf import CsrfViewMiddleware
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied


@dataclass(frozen=True)
class PlatformUser:
    id: str
    name: str
    email: str
    role: str

    @property
    def is_authenticated(self):
        return True

    @property
    def is_anonymous(self):
        return False

    @property
    def is_active(self):
        return True

    @property
    def is_staff(self):
        return self.role in ("admin", "staff")

    @property
    def is_superuser(self):
        return False


class PlatformSessionAuthentication(BaseAuthentication):
    def authenticate_header(self, request):
        return "Session"

    def authenticate(self, request):
        django_request = request._request
        user_id = django_request.session.get("platform_user_id")
        if not user_id:
            return None

        if request.method not in ("GET", "HEAD", "OPTIONS", "TRACE"):
            csrf_check = CsrfViewMiddleware(lambda unused_request: None)
            csrf_check.process_request(django_request)
            failure = csrf_check.process_view(django_request, None, (), {})
            if failure:
                raise PermissionDenied("CSRF verification failed.")

        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id, name, email, role FROM users WHERE id = %s LIMIT 1",
                [user_id],
            )
            row = cursor.fetchone()

        if row is None:
            django_request.session.flush()
            raise AuthenticationFailed("Your session has expired. Please sign in again.")

        user = PlatformUser(
            id=str(row[0]),
            name=str(row[1]),
            email=str(row[2]),
            role=str(row[3] or "student"),
        )
        return user, None
