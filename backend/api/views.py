import hashlib
import hmac
import json
import logging
import os
import re
import time
import uuid
from datetime import timedelta
from functools import wraps

import pymysql
import requests
from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.db import DatabaseError, connection, transaction
from django.middleware.csrf import CsrfViewMiddleware, get_token
from django.utils import timezone
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response

from .authentication import PlatformSessionAuthentication


SESSION_DURATION_SECONDS = 12 * 60 * 60
logger = logging.getLogger(__name__)


def _clean(value):
    return value.strip() if isinstance(value, str) else ""


def _rows(cursor):
    columns = [column[0] for column in cursor.description or ()]
    return [dict(zip(columns, row)) for row in cursor.fetchall()]


def _query(sql, params=()):
    with connection.cursor() as cursor:
        cursor.execute(sql, params)
        return _rows(cursor) if cursor.description else []


def _upsert_clause(update_columns):
    if connection.vendor == "postgresql":
        assignments = ", ".join(
            f"{column} = EXCLUDED.{column}" for column in update_columns
        )
        return f"ON CONFLICT (id) DO UPDATE SET {assignments}"
    assignments = ", ".join(
        f"{column} = VALUES({column})" for column in update_columns
    )
    return f"ON DUPLICATE KEY UPDATE {assignments}"


def _password_matches(password, stored_hash):
    if stored_hash.startswith("scrypt:"):
        parts = stored_hash.split(":")
        if len(parts) != 3:
            return False
        _, salt, key_hex = parts
        try:
            expected = bytes.fromhex(key_hex)
            actual = hashlib.scrypt(
                password.encode(), salt=salt.encode(), n=16384, r=8, p=1,
                dklen=len(expected),
            )
        except (ValueError, TypeError):
            return False
        return hmac.compare_digest(actual, expected)
    return check_password(password, stored_hash)


def _api_error(message, status=400, **extra):
    return Response({"success": False, "error": message, **extra}, status=status)


def _duration_seconds_for_question_count(question_count):
    return (max(0, int(question_count)) + 1) * 60


def _database_error(error, status=500):
    logger.error(
        "API database operation failed",
        exc_info=(type(error), error, error.__traceback__),
    )
    return _api_error("The database operation could not be completed.", status)


def _atomic_post(view):
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        if request.method == "POST":
            with transaction.atomic():
                return view(request, *args, **kwargs)
        return view(request, *args, **kwargs)
    return wrapped


def _check_csrf(request):
    django_request = request._request

    class DebugCsrfMiddleware(CsrfViewMiddleware):
        def _reject(self, request, reason):
            logger.warning("CSRF validation failed: %s", reason)
            return super()._reject(request, reason)

    csrf_check = DebugCsrfMiddleware(lambda unused_request: None)
    csrf_check.process_request(django_request)

    if csrf_check.process_view(django_request, None, (), {}):
        return _api_error("CSRF verification failed.", 403)

    return None


def _serialize_user(user):
    return {
        "id": str(user["id"]),
        "name": str(user["name"]),
        "email": str(user["email"]),
        "role": str(user.get("role") or "student"),
    }


def _start_platform_session(request, user):
    session = request._request.session
    session.cycle_key()
    session["platform_user_id"] = str(user["id"])
    session.set_expiry(SESSION_DURATION_SECONDS)


@api_view(["GET"])
def api_root(request):
    return Response({
        "service": "MockTest Platform Django REST API",
        "status": "running",
        "health": "/api/db-status",
    })


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def csrf_token(request):
    return Response({"csrfToken": get_token(request._request)})


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def register(request):
    csrf_failure = _check_csrf(request)
    if csrf_failure:
        return csrf_failure

    name = _clean(request.data.get("name"))
    email = _clean(request.data.get("email")).lower()
    password = request.data.get("password")
    if not name or not email or not isinstance(password, str) or not password:
        return _api_error("Name, email and password are required.")
    if not re.fullmatch(r"\S+@\S+\.\S+", email):
        return _api_error("Please enter a valid email address.")
    if len(password) < 6:
        return _api_error("Password must be at least 6 characters.")
    try:
        if _query("SELECT id FROM users WHERE email = %s LIMIT 1", [email]):
            return _api_error("An account with this email already exists.", 409)
        user_id = f"student-{uuid.uuid4()}"
        _query(
            "INSERT INTO users (id, name, email, password_hash, role) VALUES (%s, %s, %s, %s, %s)",
            [user_id, name, email, make_password(password), "student"],
        )
        user = {"id": user_id, "name": name, "email": email, "role": "student"}
        _start_platform_session(request, user)
        return Response({"success": True, "user": user}, status=201)
    except DatabaseError:
        return _api_error("Unable to create the account right now.", 500)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def login(request):
    csrf_failure = _check_csrf(request)
    if csrf_failure:
        return csrf_failure

    email = _clean(request.data.get("email")).lower()
    password = request.data.get("password")
    if not email or not isinstance(password, str) or not password:
        return _api_error("Email and password are required.")
    try:
        users = _query(
            "SELECT id, name, email, password_hash, role FROM users WHERE email = %s LIMIT 1",
            [email],
        )
        user = users[0] if users else None
        if not user or not _password_matches(password, str(user["password_hash"])):
            return _api_error("Invalid email or password.", 401)
        result_user = _serialize_user(user)
        _start_platform_session(request, result_user)
        return Response({"success": True, "user": result_user})
    except DatabaseError:
        return _api_error("Unable to login right now.", 500)


@api_view(["GET"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response({"user": _serialize_user({
        "id": request.user.id,
        "name": request.user.name,
        "email": request.user.email,
        "role": request.user.role,
    })})


@api_view(["POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def logout(request):
    request._request.session.flush()
    return Response({"success": True})


def _login_social_user(request, email, name):
    normalized_email = email.lower()
    users = _query(
        "SELECT id, name, email, role FROM users WHERE email = %s LIMIT 1",
        [normalized_email],
    )
    if users:
        user = users[0]
        if str(user.get("role") or "student") != "student":
            return _api_error("Social sign-in is only available for student accounts.", 403)
    else:
        user = {
            "id": f"student-{uuid.uuid4()}",
            "name": name or normalized_email,
            "email": normalized_email,
            "role": "student",
        }
        _query(
            "INSERT INTO users (id, name, email, password_hash, role) VALUES (%s, %s, %s, %s, %s)",
            [user["id"], user["name"], user["email"], make_password(str(uuid.uuid4())), "student"],
        )
    _start_platform_session(request, user)
    return Response({"success": True, "user": _serialize_user(user)})


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def google_login(request):
    csrf_failure = _check_csrf(request)
    if csrf_failure:
        return csrf_failure

    credential = request.data.get("credential", "")
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    if not credential or not client_id:
        return Response({"error": "Google sign-in is not configured."}, status=400)
    try:
        result = requests.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"id_token": credential},
            timeout=10,
        )
        payload = result.json()
        if (
            not result.ok or payload.get("aud") != client_id
            or payload.get("email_verified") not in (True, "true")
            or not payload.get("sub") or not payload.get("email")
        ):
            return Response({"error": "Google account verification failed."}, status=401)
        return _login_social_user(request, payload["email"], payload.get("name") or payload["email"])
    except (requests.RequestException, ValueError):
        return Response({"error": "Unable to verify the Google account right now."}, status=502)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def facebook_login(request):
    csrf_failure = _check_csrf(request)
    if csrf_failure:
        return csrf_failure

    access_token = request.data.get("accessToken", "")
    app_id = os.getenv("FACEBOOK_APP_ID")
    app_secret = os.getenv("FACEBOOK_APP_SECRET")
    if not access_token or not app_id or not app_secret:
        return Response({"error": "Facebook sign-in is not configured."}, status=400)
    try:
        debug_response = requests.get(
            "https://graph.facebook.com/debug_token",
            params={"input_token": access_token, "access_token": f"{app_id}|{app_secret}"},
            timeout=10,
        )
        debug_data = debug_response.json().get("data", {})
        if (
            not debug_response.ok or debug_data.get("app_id") != app_id
            or not debug_data.get("is_valid") or not debug_data.get("user_id")
        ):
            return Response({"error": "Facebook account verification failed."}, status=401)
        profile_response = requests.get(
            f"https://graph.facebook.com/{debug_data['user_id']}",
            params={"fields": "id,name,email,picture", "access_token": access_token},
            timeout=10,
        )
        profile = profile_response.json()
        if not profile_response.ok or not profile.get("id") or not profile.get("email"):
            return Response({"error": "Facebook account email could not be verified."}, status=401)
        return _login_social_user(request, profile["email"], profile.get("name") or profile["email"])
    except (requests.RequestException, ValueError):
        return Response({"error": "Unable to verify the Facebook account right now."}, status=502)


def _db_status():
    names = (
        "users", "exams", "subjects", "questions", "previous_papers",
        "tricks_tips", "test_configs", "test_attempts", "student_responses",
        "attempt_drafts",
    )
    counts = {}
    table_errors = {}
    with connection.cursor() as cursor:
        cursor.execute("SELECT 1")
        for table in names:
            try:
                cursor.execute(
                    f"SELECT COUNT(*) FROM {connection.ops.quote_name(table)}"
                )
                counts[table] = int(cursor.fetchone()[0])
            except DatabaseError as error:
                logger.error("Database status query failed for %s", table, exc_info=True)
                table_errors[table] = "Database check failed."
    return {
        "connected": True,
        "host": settings.DATABASES["default"]["HOST"],
        "port": int(settings.DATABASES["default"]["PORT"]),
        "user": settings.DATABASES["default"]["USER"],
        "database": settings.DATABASES["default"]["NAME"],
        "counts": counts,
        "tableErrors": table_errors or None,
    }


@api_view(["GET"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAdminUser])
def db_status(request):
    try:
        status = _db_status()
        status["timestamp"] = __import__("datetime").datetime.now(
            __import__("datetime").timezone.utc
        ).isoformat()
        return Response(status)
    except DatabaseError as error:
        logger.error("Database status query failed", exc_info=True)
        return Response({
            "connected": False,
            "host": settings.DATABASES["default"]["HOST"],
            "port": int(settings.DATABASES["default"]["PORT"]),
            "user": settings.DATABASES["default"]["USER"],
            "database": settings.DATABASES["default"]["NAME"],
            "error": "Database status is unavailable.",
        }, status=503)


@api_view(["GET"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAdminUser])
def schema_sql(request):
    schema_name = (
        "schema_postgres.sql"
        if connection.vendor == "postgresql"
        else "schema.sql"
    )
    path = settings.PROJECT_ROOT / schema_name
    if not path.is_file():
        return Response({"error": f"{schema_name} not found"}, status=404)
    from django.http import HttpResponse

    return HttpResponse(path.read_text(encoding="utf-8"), content_type="text/plain")


@api_view(["POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAdminUser])
def initialize_database(request):
    if connection.vendor == "postgresql":
        from .database_setup import initialize_postgresql_database

        try:
            initialize_postgresql_database()
            status = _db_status()
            return Response({
                "success": True,
                "message": "PostgreSQL database and all tables initialized successfully.",
                "verification": status,
            })
        except Exception as error:
            return _database_error(error)

    schema_path = settings.PROJECT_ROOT / "schema.sql"
    if not schema_path.is_file():
        return _api_error("schema.sql not found in project root", 404)
    config = settings.DATABASES["default"]
    try:
        sql_connection = pymysql.connect(
            host=config["HOST"], port=int(config["PORT"]),
            user=config["USER"], password=config["PASSWORD"],
            charset="utf8mb4", autocommit=True,
        )
        try:
            schema = re.sub(r"/\*[\s\S]*?\*/", "", schema_path.read_text(encoding="utf-8"))
            statements = [part.strip() for part in schema.split(";") if part.strip()]
            with sql_connection.cursor() as cursor:
                for statement in statements:
                    if statement.startswith("CREATE TABLE IF NOT EXISTS `attempt_drafts`"):
                        for column, reference_table in (
                            ("user_id", "users"),
                            ("exam_id", "exams"),
                        ):
                            cursor.execute("""
                                SELECT character_set_name, collation_name
                                FROM information_schema.columns
                                WHERE table_schema = DATABASE() AND table_name = %s AND column_name = 'id'
                            """, [reference_table])
                            reference = cursor.fetchone()
                            if reference and reference[0] and reference[1]:
                                charset, collation = reference
                                if not re.fullmatch(r"[A-Za-z0-9_]+", charset + collation):
                                    raise ValueError("Database collation metadata is invalid.")
                                statement = re.sub(
                                    rf"(`{column}`\s+VARCHAR\(64\))",
                                    rf"\1 CHARACTER SET {charset} COLLATE {collation}",
                                    statement,
                                    count=1,
                                )
                    cursor.execute(statement)
                migrations = [
                    ("questions", "topic_name", "VARCHAR(128) DEFAULT ''"),
                    ("questions", "question_year", "INT DEFAULT NULL"),
                    ("questions", "paper_name", "VARCHAR(255) DEFAULT ''"),
                    ("questions", "source", "ENUM('Previous Paper', 'Practice', 'Custom') DEFAULT 'Practice'"),
                    ("test_attempts", "source_draft_id", "VARCHAR(64) DEFAULT NULL"),
                    ("student_responses", "is_marked_for_review", "BOOLEAN NOT NULL DEFAULT FALSE"),
                ]
                for table, column, definition in migrations:
                    cursor.execute("""
                        SELECT COUNT(*) FROM information_schema.columns
                        WHERE table_schema = DATABASE() AND table_name = %s AND column_name = %s
                    """, [table, column])
                    if not cursor.fetchone()[0]:
                        cursor.execute(
                            f"ALTER TABLE `{table}` ADD COLUMN `{column}` {definition}"
                        )
                cursor.execute("""
                    SELECT COUNT(*) FROM information_schema.statistics
                    WHERE table_schema = DATABASE() AND table_name = 'test_attempts'
                      AND index_name = 'uq_attempts_source_draft_id'
                """)
                if not cursor.fetchone()[0]:
                    cursor.execute(
                        "ALTER TABLE test_attempts ADD UNIQUE INDEX uq_attempts_source_draft_id (source_draft_id)"
                    )
        finally:
            sql_connection.close()
        status = _db_status()
        return Response({
            "success": True,
            "message": "MySQL database and all tables initialized successfully.",
            "verification": status,
        })
    except Exception as error:
        return _database_error(error)


@api_view(["GET"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAdminUser])
def db_counts(request):
    try:
        status = _db_status()
        if status["tableErrors"]:
            return Response({
                "success": False, "database": status["database"],
                "counts": status["counts"], "tableErrors": status["tableErrors"],
            }, status=500)
        counts = status["counts"]
        return Response({
            "success": True, "database": status["database"],
            **{name: counts.get(name, 0) for name in (
                "users", "exams", "subjects", "questions",
                "test_attempts", "student_responses",
            )},
        })
    except DatabaseError as error:
        return _database_error(error, 503)


@api_view(["GET", "POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def exams(request):
    if request.method == "POST":
        if not request.user.is_staff:
            return _api_error("Administrator access is required.", 403)
        body = request.data
        if not isinstance(body, dict):
            return _api_error("A JSON object is required.")
        title = _clean(body.get("title"))
        category_id = _clean(body.get("categoryId") or body.get("category_id"))
        category_name = _clean(body.get("categoryName") or body.get("category_name"))
        if not title or not category_id or not category_name:
            return _api_error("title, categoryId and categoryName are required.")
        try:
            duration = int(body.get("durationMinutes", body.get("duration_minutes")))
            total_marks = float(body.get("totalMarks", body.get("total_marks")))
            passing_marks = float(body.get("passingMarks", body.get("passing_marks", 0)))
            negative_ratio = float(body.get("negativeMarkingRatio", body.get("negative_marking_ratio", 0)))
            marks_per_question = float(body.get("marksPerQuestion", body.get("marks_per_question", 1)))
        except (TypeError, ValueError):
            return _api_error("Exam duration and scoring values must be numeric.")
        if (
            duration < 1 or duration > 1440 or total_marks <= 0 or passing_marks < 0
            or passing_marks > total_marks or negative_ratio < 0 or negative_ratio > 1
            or marks_per_question <= 0
        ):
            return _api_error("Exam duration and scoring values are outside allowed ranges.")
        exam_id = f"exam-{uuid.uuid4()}"
        values = [
            exam_id, title, category_id, category_name,
            _clean(body.get("subcategoryName") or body.get("subcategory_name")),
            _clean(body.get("description")), duration, total_marks, passing_marks,
            negative_ratio, marks_per_question,
            _clean(body.get("difficulty")) or "Moderate",
            _clean(body.get("badge")), bool(body.get("isPopular", False)),
        ]
        try:
            _query("""
                INSERT INTO exams (id, title, category_id, category_name, subcategory_name,
                    description, duration_minutes, total_marks, passing_marks,
                    negative_marking_ratio, marks_per_question, difficulty, badge, is_popular)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, values)
            return Response({
                "id": exam_id, "title": title, "category_id": category_id,
                "category_name": category_name, "subcategory_name": values[4],
                "description": values[5], "duration_minutes": duration,
                "total_marks": total_marks, "passing_marks": passing_marks,
                "negative_marking_ratio": negative_ratio,
                "marks_per_question": marks_per_question, "difficulty": values[11],
                "badge": values[12], "is_popular": values[13],
            }, status=201)
        except DatabaseError as error:
            return _database_error(error)
    try:
        return Response(_query("""
            SELECT id, title, category_id, category_name, subcategory_name,
                   description, duration_minutes, total_marks, passing_marks,
                   negative_marking_ratio, marks_per_question, difficulty, badge,
                   is_popular, created_at, updated_at
            FROM exams ORDER BY created_at DESC, title ASC
        """))
    except DatabaseError as error:
        return _database_error(error)


@api_view(["PUT", "DELETE"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def exam_detail(request, exam_id):
    if not request.user.is_staff:
        return _api_error("Administrator access is required.", 403)
    if request.method == "DELETE":
        try:
            with connection.cursor() as cursor:
                cursor.execute("DELETE FROM exams WHERE id = %s", [exam_id])
                if not cursor.rowcount:
                    return _api_error("Exam not found.", 404)
            return Response(status=204)
        except DatabaseError as error:
            return _database_error(error)
    body = request.data
    title = _clean(body.get("title"))
    category_id = _clean(body.get("categoryId") or body.get("category_id"))
    category_name = _clean(body.get("categoryName") or body.get("category_name"))
    if not title or not category_id or not category_name:
        return _api_error("title, categoryId and categoryName are required.")
    try:
        duration = int(body.get("durationMinutes", body.get("duration_minutes")))
        total_marks = float(body.get("totalMarks", body.get("total_marks")))
        passing_marks = float(body.get("passingMarks", body.get("passing_marks", 0)))
        negative_ratio = float(body.get("negativeMarkingRatio", body.get("negative_marking_ratio", 0)))
        marks_per_question = float(body.get("marksPerQuestion", body.get("marks_per_question", 1)))
    except (TypeError, ValueError):
        return _api_error("Exam duration and scoring values must be numeric.")
    if duration < 1 or duration > 1440 or total_marks <= 0 or passing_marks < 0 or passing_marks > total_marks or negative_ratio < 0 or negative_ratio > 1 or marks_per_question <= 0:
        return _api_error("Exam duration and scoring values are outside allowed ranges.")
    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                UPDATE exams SET title = %s, category_id = %s, category_name = %s,
                    subcategory_name = %s, description = %s, duration_minutes = %s,
                    total_marks = %s, passing_marks = %s, negative_marking_ratio = %s,
                    marks_per_question = %s, difficulty = %s, badge = %s, is_popular = %s
                WHERE id = %s
            """, [
                title, category_id, category_name,
                _clean(body.get("subcategoryName") or body.get("subcategory_name")),
                _clean(body.get("description")), duration, total_marks, passing_marks,
                negative_ratio, marks_per_question, _clean(body.get("difficulty")) or "Moderate",
                _clean(body.get("badge")), bool(body.get("isPopular", False)), exam_id,
            ])
            if not cursor.rowcount:
                cursor.execute("SELECT id FROM exams WHERE id = %s", [exam_id])
                if not cursor.fetchone():
                    return _api_error("Exam not found.", 404)
        return Response({"id": exam_id, "title": title})
    except DatabaseError as error:
        return _database_error(error)


@api_view(["GET", "POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def subjects(request):
    if request.method == "POST":
        if not request.user.is_staff:
            return _api_error("Administrator access is required.", 403)
        body = request.data
        exam_id = _clean(body.get("examId") or body.get("exam_id"))
        name = _clean(body.get("name"))
        if not exam_id or not name:
            return _api_error("examId and name are required.")
        try:
            if not _query("SELECT id FROM exams WHERE id = %s LIMIT 1", [exam_id]):
                return _api_error("The selected exam does not exist.", 404)
            subject_id = f"subject-{uuid.uuid4()}"
            description = _clean(body.get("description"))
            _query(
                "INSERT INTO subjects (id, exam_id, name, description) VALUES (%s, %s, %s, %s)",
                [subject_id, exam_id, name, description],
            )
            return Response({
                "id": subject_id, "exam_id": exam_id, "name": name,
                "description": description,
            }, status=201)
        except DatabaseError as error:
            return _database_error(error)
    try:
        return Response(_query("""
            SELECT id, exam_id, name, description, created_at
            FROM subjects ORDER BY exam_id, name
        """))
    except DatabaseError as error:
        return _database_error(error)


@api_view(["PUT", "DELETE"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def subject_detail(request, subject_id):
    if not request.user.is_staff:
        return _api_error("Administrator access is required.", 403)
    try:
        if request.method == "DELETE":
            with connection.cursor() as cursor:
                cursor.execute("DELETE FROM subjects WHERE id = %s", [subject_id])
                if not cursor.rowcount:
                    return _api_error("Subject not found.", 404)
            return Response(status=204)
        body = request.data
        name = _clean(body.get("name"))
        exam_id = _clean(body.get("examId") or body.get("exam_id"))
        if not name or not exam_id:
            return _api_error("examId and name are required.")
        if not _query("SELECT id FROM exams WHERE id = %s LIMIT 1", [exam_id]):
            return _api_error("The selected exam does not exist.", 404)
        with connection.cursor() as cursor:
            cursor.execute("""
                UPDATE subjects SET exam_id = %s, name = %s, description = %s
                WHERE id = %s
            """, [exam_id, name, _clean(body.get("description")), subject_id])
            if not cursor.rowcount:
                cursor.execute("SELECT id FROM subjects WHERE id = %s", [subject_id])
                if not cursor.fetchone():
                    return _api_error("Subject not found.", 404)
        return Response({"id": subject_id, "exam_id": exam_id, "name": name})
    except DatabaseError as error:
        return _database_error(error)


@api_view(["GET", "POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def questions(request):
    if request.method == "POST":
        if not request.user.is_staff:
            return _api_error("Administrator access is required.", 403)
        try:
            question = _normalize_question_payload(request.data)
            question_id = f"question-{uuid.uuid4()}"
            _query("""
                INSERT INTO questions (id, exam_id, subject_id, question_text, option_a,
                    option_b, option_c, option_d, correct_answer_index, explanation,
                    difficulty, marks, negative_marks, topic_name, question_year,
                    paper_name, source)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, [
                question_id, question["examId"], question["subjectId"],
                question["questionText"], *question["options"],
                question["correctAnswerIndex"], question["explanation"],
                question["difficulty"], question["marks"], question["negativeMarks"],
                question["topicName"], question["year"], question["paperName"],
                question["source"],
            ])
            return Response({"id": question_id, **question}, status=201)
        except ValueError as error:
            return _api_error(str(error))
        except DatabaseError as error:
            return _database_error(error)
    try:
        rows = _query("""
            SELECT q.id, q.exam_id, q.subject_id, q.question_text, q.option_a,
                   q.option_b, q.option_c, q.option_d, q.correct_answer_index,
                   q.explanation, q.difficulty, q.marks, q.negative_marks,
                   q.topic_name, q.question_year, q.paper_name, q.source, q.created_at,
                   e.title AS exam_title, s.name AS subject_name
            FROM questions q
            LEFT JOIN exams e ON e.id = q.exam_id
            LEFT JOIN subjects s ON s.id = q.subject_id
            ORDER BY q.created_at ASC, q.id ASC
        """)
        for row in rows:
            row["id"] = str(row["id"])
            row["correct_answer_index"] = int(row["correct_answer_index"])
            if not request.user.is_staff:
                row.pop("correct_answer_index", None)
                row.pop("explanation", None)
        return Response(rows)
    except DatabaseError as error:
        return _database_error(error)


def _normalize_question_payload(body):
    if not isinstance(body, dict):
        raise ValueError("A JSON object is required.")
    exam_id = _clean(body.get("examId") or body.get("exam_id"))
    subject_id = _clean(body.get("subjectId") or body.get("subject_id"))
    question_text = _clean(body.get("questionText") or body.get("question_text"))
    options = body.get("options")
    if not isinstance(options, list) or len(options) != 4:
        options = [
            body.get("option_a", body.get("optionA")),
            body.get("option_b", body.get("optionB")),
            body.get("option_c", body.get("optionC")),
            body.get("option_d", body.get("optionD")),
        ]
    options = [_clean(option) for option in options]
    if not exam_id or not subject_id or not question_text or any(not option for option in options):
        raise ValueError("Exam, subject, question text and all four options are required.")
    try:
        correct_index = int(body.get("correctAnswerIndex", body.get("correct_answer_index")))
        marks = float(body.get("marks", 1))
        negative_marks = float(body.get("negativeMarks", body.get("negative_marks", 0)))
        year_value = body.get("year", body.get("question_year"))
        year = int(year_value) if year_value not in (None, "") else None
    except (TypeError, ValueError):
        raise ValueError("Answer key, marks and year values are invalid.")
    if correct_index not in range(4) or marks < 0 or negative_marks < 0:
        raise ValueError("Answer key and marks are outside allowed ranges.")
    if not _query("SELECT id FROM subjects WHERE id = %s AND exam_id = %s LIMIT 1", [subject_id, exam_id]):
        raise ValueError("The selected subject does not belong to this exam.")
    difficulty = _clean(body.get("difficulty")) or "Medium"
    if difficulty not in ("Easy", "Medium", "Hard"):
        raise ValueError("Difficulty must be Easy, Medium or Hard.")
    source = _clean(body.get("source")) or "Practice"
    if source not in ("Previous Paper", "Practice", "Custom"):
        raise ValueError("Question source is invalid.")
    return {
        "examId": exam_id,
        "subjectId": subject_id,
        "questionText": question_text,
        "options": options,
        "correctAnswerIndex": correct_index,
        "explanation": _clean(body.get("explanation")),
        "difficulty": difficulty,
        "marks": marks,
        "negativeMarks": negative_marks,
        "topicName": _clean(body.get("topicName") or body.get("topic_name")),
        "year": year,
        "paperName": _clean(body.get("paperName") or body.get("paper_name")),
        "source": source,
    }


@api_view(["PUT", "DELETE"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def question_detail(request, question_id):
    if not request.user.is_staff:
        return _api_error("Administrator access is required.", 403)
    if request.method == "DELETE":
        try:
            with connection.cursor() as cursor:
                cursor.execute("DELETE FROM questions WHERE id = %s", [question_id])
                if not cursor.rowcount:
                    return _api_error("Question not found.", 404)
            return Response(status=204)
        except DatabaseError as error:
            return _database_error(error)
    try:
        question = _normalize_question_payload(request.data)
        with connection.cursor() as cursor:
            cursor.execute("""
                UPDATE questions SET exam_id = %s, subject_id = %s, question_text = %s,
                    option_a = %s, option_b = %s, option_c = %s, option_d = %s,
                    correct_answer_index = %s, explanation = %s, difficulty = %s,
                    marks = %s, negative_marks = %s, topic_name = %s, question_year = %s,
                    paper_name = %s, source = %s
                WHERE id = %s
            """, [
                question["examId"], question["subjectId"], question["questionText"],
                *question["options"], question["correctAnswerIndex"],
                question["explanation"], question["difficulty"], question["marks"],
                question["negativeMarks"], question["topicName"], question["year"],
                question["paperName"], question["source"], question_id,
            ])
            if not cursor.rowcount:
                exists = _query("SELECT id FROM questions WHERE id = %s LIMIT 1", [question_id])
                if not exists:
                    return _api_error("Question not found.", 404)
        return Response({"id": question_id, **question})
    except ValueError as error:
        return _api_error(str(error))
    except DatabaseError as error:
        return _database_error(error)


@api_view(["POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAdminUser])
def bulk_delete_questions(request):
    subject_id = _clean(request.data.get("subjectId") or request.data.get("subject_id"))
    if not subject_id:
        return _api_error("subjectId is required.")
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT id FROM subjects WHERE id = %s LIMIT 1", [subject_id])
            if not cursor.fetchone():
                return _api_error("Subject not found.", 404)
            cursor.execute("DELETE FROM questions WHERE subject_id = %s", [subject_id])
            deleted_count = cursor.rowcount
        return Response({"deletedCount": deleted_count})
    except DatabaseError as error:
        return _database_error(error)


@api_view(["GET", "POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def previous_papers(request):
    if request.method == "POST":
        if not request.user.is_staff:
            return _api_error("Administrator access is required.", 403)
        body = request.data
        exam_id = body.get("examId")
        paper_name = body.get("paperName")
        try:
            year = int(body.get("year"))
        except (TypeError, ValueError):
            year = None
        if not exam_id or not paper_name or year is None:
            return _api_error("examId, paperName and year are required.")
        paper_id = body.get("id") or f"paper-{uuid.uuid4()}"
        subject = body.get("subject", "")
        difficulty = body.get("difficulty", "Medium")
        try:
            _query(
                "INSERT INTO previous_papers (id, exam_id, paper_name, year, subject, difficulty) VALUES (%s, %s, %s, %s, %s, %s)",
                [paper_id, exam_id, paper_name, year, subject, difficulty],
            )
            return Response({
                "id": paper_id, "examId": exam_id, "paperName": paper_name,
                "year": year, "subject": subject, "difficulty": difficulty,
            }, status=201)
        except DatabaseError as error:
            return _database_error(error)
    try:
        return Response(_query("""
            SELECT p.*, e.title AS exam_name,
                   (SELECT COUNT(*) FROM questions q
                    WHERE q.paper_name = p.paper_name AND q.exam_id = p.exam_id) AS total_questions
            FROM previous_papers p LEFT JOIN exams e ON e.id = p.exam_id
            ORDER BY p.year DESC, p.paper_name ASC
        """))
    except DatabaseError as error:
        return _database_error(error)


@api_view(["GET", "PUT", "DELETE"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def previous_paper_detail(request, paper_id):
    if request.method == "GET":
        rows = _query("SELECT * FROM previous_papers WHERE id = %s", [paper_id])
        return Response(rows[0] if rows else {"error": "Previous paper not found."}, status=200 if rows else 404)
    if request.method == "DELETE":
        if not request.user.is_staff:
            return _api_error("Administrator access is required.", 403)
        _query("DELETE FROM previous_papers WHERE id = %s", [paper_id])
        return Response(status=204)
    if not request.user.is_staff:
        return _api_error("Administrator access is required.", 403)
    body = request.data
    try:
        year = int(body.get("year"))
        with connection.cursor() as cursor:
            cursor.execute(
                "UPDATE previous_papers SET paper_name = %s, year = %s, subject = %s, difficulty = %s WHERE id = %s",
                [body.get("paperName"), year, body.get("subject", ""), body.get("difficulty", "Medium"), paper_id],
            )
            updated = cursor.rowcount
        if not updated:
            return Response({"error": "Previous paper not found."}, status=404)
        return Response({"id": paper_id, "paperName": body.get("paperName"), "year": year, "subject": body.get("subject", ""), "difficulty": body.get("difficulty", "Medium")})
    except (TypeError, ValueError, DatabaseError) as error:
        return _database_error(error)


@api_view(["GET"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def topics(request):
    try:
        return Response(_query("""
            SELECT DISTINCT exam_id, subject_id, topic_name AS topic
            FROM questions WHERE topic_name IS NOT NULL AND topic_name <> ''
            ORDER BY exam_id, subject_id, topic_name
        """))
    except DatabaseError as error:
        return _database_error(error)


@api_view(["GET", "POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def tricks(request):
    if request.method == "GET":
        try:
            return Response(_query("SELECT * FROM tricks_tips ORDER BY subject, topic, title"))
        except DatabaseError as error:
            return _database_error(error)
    if not request.user.is_staff:
        return _api_error("Administrator access is required.", 403)
    body = request.data
    required = ("examId", "subject", "topic", "title")
    if any(not body.get(key) for key in required):
        return _api_error("examId, subject, topic and title are required.")
    trick_id = body.get("id") or f"trick-{uuid.uuid4()}"
    try:
        _query("""
            INSERT INTO tricks_tips (id, exam_id, subject, topic, title, code_word, explanation, example, notes)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, [
            trick_id, body["examId"], body["subject"], body["topic"], body["title"],
            body.get("codeWord", ""), body.get("explanation", ""),
            body.get("example", ""), body.get("notes", ""),
        ])
        return Response({**body, "id": trick_id}, status=201)
    except DatabaseError as error:
        return _database_error(error)


@api_view(["PUT", "DELETE"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def trick_detail(request, trick_id):
    if not request.user.is_staff:
        return _api_error("Administrator access is required.", 403)
    if request.method == "DELETE":
        _query("DELETE FROM tricks_tips WHERE id = %s", [trick_id])
        return Response(status=204)
    body = request.data
    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                UPDATE tricks_tips SET subject = %s, topic = %s, title = %s,
                    code_word = %s, explanation = %s, example = %s, notes = %s
                WHERE id = %s
            """, [
                body.get("subject"), body.get("topic"), body.get("title"),
                body.get("codeWord", ""), body.get("explanation", ""),
                body.get("example", ""), body.get("notes", ""), trick_id,
            ])
            updated = cursor.rowcount
        if not updated:
            return Response({"error": "Trick not found."}, status=404)
        return Response({**body, "id": trick_id})
    except DatabaseError as error:
        return _database_error(error)


@api_view(["POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAdminUser])
def create_test(request):
    body = request.data
    try:
        question_count = max(1, int(body.get("questionCount", 0)))
    except (TypeError, ValueError):
        question_count = 0
    if not body.get("name") or not body.get("examId") or not question_count:
        return _api_error("name, examId and questionCount are required.")
    test_id = body.get("id") or f"test-{uuid.uuid4()}"
    duration_seconds = _duration_seconds_for_question_count(question_count)
    try:
        _query("""
            INSERT INTO test_configs (id, name, exam_id, question_count, duration_seconds,
                difficulty_distribution, subjects, topics, source, randomize_questions)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, [
            test_id, body["name"], body["examId"], question_count, duration_seconds,
            json.dumps(body.get("difficultyDistribution", {})),
            json.dumps(body.get("subjects", [])), json.dumps(body.get("topics", [])),
            body.get("source", "Practice"), body.get("randomizeQuestions") is not False,
        ])
        return Response({
            **body, "id": test_id, "questionCount": question_count,
            "durationSeconds": duration_seconds, "durationMinutes": duration_seconds // 60,
        }, status=201)
    except DatabaseError as error:
        return _database_error(error)


def _text(value):
    return "" if value is None else str(value).strip()


def _stable_id(prefix, value):
    return f"{prefix}_{hashlib.sha1(value.encode()).hexdigest()[:20]}"


@api_view(["POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAdminUser])
def bulk_questions(request):
    submitted = request.data.get("questions")
    if not isinstance(submitted, list) or not submitted:
        return _api_error("No questions received.")
    saved = 0
    try:
        with transaction.atomic():
            with connection.cursor() as cursor:
                for index, question in enumerate(submitted):
                    text = _text(question.get("question_text") or question.get("questionText"))
                    if not text:
                        raise ValueError(f"Row {index + 1}: question text is empty")
                    options = []
                    for position, letter in enumerate("abcd"):
                        option = question.get(f"option_{letter}", question.get(f"option{letter.upper()}"))
                        if option is None:
                            supplied_options = question.get("options") or []
                            option = supplied_options[position] if position < len(supplied_options) else None
                        options.append(_text(option))
                    if any(not option for option in options):
                        raise ValueError(f"Row {index + 1}: all four options are required")
                    raw_correct = _text(
                        question.get("correct_answer_index", question.get("correctAnswerIndex",
                        question.get("correct_option", question.get("correctOption", ""))))
                    ).upper()
                    if raw_correct in "ABCD" and len(raw_correct) == 1:
                        correct_index = ord(raw_correct) - ord("A")
                    else:
                        try:
                            correct_index = int(raw_correct)
                        except ValueError as error:
                            raise ValueError(f'Invalid correct option: "{raw_correct or "(empty)"}"') from error
                    if correct_index not in (0, 1, 2, 3):
                        raise ValueError(f'Invalid correct option: "{raw_correct}"')

                    exam_name = _text(
                        question.get("exam_name") or question.get("examName")
                        or question.get("exam_title") or question.get("examTitle")
                    ) or f"Exam {_text(question.get('exam_id') or question.get('examId')) or '1'}"
                    subject_name = _text(
                        question.get("subject_name") or question.get("subjectName")
                    ) or f"Subject {_text(question.get('subject_id') or question.get('subjectId')) or '1'}"
                    explicit_exam = _text(question.get("exam_id") or question.get("examId"))
                    explicit_subject = _text(question.get("subject_id") or question.get("subjectId"))
                    exam_id = explicit_exam if explicit_exam and not explicit_exam.isdigit() else _stable_id("exam", exam_name.lower())
                    subject_id = explicit_subject if explicit_subject and not explicit_subject.isdigit() else _stable_id("subject", f"{exam_id}|{subject_name.lower()}")
                    question_id = _text(question.get("id") or question.get("question_id") or question.get("questionId")) or _stable_id("q", f"{exam_id}|{subject_id}|{text}")
                    difficulty = _text(question.get("difficulty"))
                    difficulty = difficulty if difficulty in ("Easy", "Medium", "Hard") else "Medium"
                    source = _text(question.get("source"))
                    source = source if source in ("Previous Paper", "Practice", "Custom") else "Practice"
                    cursor.execute("""
                        INSERT INTO exams (id, title, category_id, category_name, subcategory_name,
                            description, duration_minutes, total_marks, passing_marks,
                            negative_marking_ratio, marks_per_question, difficulty, badge, is_popular)
                        VALUES (%s, %s, 'cat-competitive', 'Competitive Exams', '', %s, %s, %s, %s, %s, %s, %s, '', FALSE)
                    """ + _upsert_clause(["title", "category_name"]), [
                        exam_id, exam_name, f"Imported from CSV: {exam_name}",
                        int(question.get("duration_minutes") or question.get("durationMinutes") or 60),
                        int(question.get("total_marks") or question.get("totalMarks") or len(submitted)),
                        int(question.get("passing_marks") or question.get("passingMarks") or 40),
                        float(question.get("negative_marking_ratio") or question.get("negativeMarkingRatio") or 0.333),
                        float(question.get("marks_per_question") or question.get("marksPerQuestion") or 1),
                        difficulty,
                    ])
                    cursor.execute("""
                        INSERT INTO subjects (id, exam_id, name, description)
                        VALUES (%s, %s, %s, %s)
                    """ + _upsert_clause(["exam_id", "name"]), [
                        subject_id, exam_id, subject_name, f"Imported subject for {exam_name}",
                    ])
                    cursor.execute("""
                        INSERT INTO questions (id, exam_id, subject_id, question_text, option_a, option_b,
                            option_c, option_d, correct_answer_index, explanation, difficulty, marks,
                            negative_marks, topic_name, question_year, paper_name, source)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """ + _upsert_clause([
                        "exam_id", "subject_id", "question_text", "option_a",
                        "option_b", "option_c", "option_d", "correct_answer_index",
                        "explanation", "difficulty", "marks", "negative_marks",
                        "topic_name", "question_year", "paper_name", "source",
                    ]), [
                        question_id, exam_id, subject_id, text, *options, correct_index,
                        _text(question.get("explanation")) or None, difficulty,
                        float(question.get("marks") or 1), float(question.get("negative_marks") or question.get("negativeMarks") or 0.33),
                        _text(question.get("topic_name") or question.get("topicName")),
                        question.get("question_year") or question.get("year") or None,
                        _text(question.get("paper_name") or question.get("paperName")), source,
                    ])
                    saved += 1
        return Response({
            "success": True, "count": saved, "questions_added": saved,
            "message": f"{saved} questions saved to the database successfully.",
        })
    except DatabaseError as error:
        return _database_error(error)
    except (ValueError, TypeError) as error:
        return _api_error(str(error))


@api_view(["GET"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def exam_questions(request, exam_id):
    try:
        rows = _query("""
            SELECT q.id AS question_id, q.exam_id, q.subject_id, q.question_text,
                   q.option_a, q.option_b, q.option_c, q.option_d,
                   q.correct_answer_index, q.explanation, q.difficulty, q.marks,
                   q.negative_marks, s.name AS subject_name
            FROM questions q LEFT JOIN subjects s ON s.id = q.subject_id
            WHERE q.exam_id = %s ORDER BY q.created_at ASC, q.id ASC
        """, [exam_id])
        if not request.user.is_staff:
            for row in rows:
                row.pop("correct_answer_index", None)
                row.pop("explanation", None)
        return Response(rows)
    except DatabaseError as error:
        return _database_error(error)


@api_view(["GET", "POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
@_atomic_post
def attempts(request):
    if request.method == "GET":
        try:
            requested_id = _clean(request.query_params.get("id"))
            if request.user.is_staff:
                if requested_id:
                    attempt_rows = _query("""
                        SELECT ta.*
                        FROM test_attempts ta
                        WHERE ta.id = %s LIMIT 1
                    """, [requested_id])
                else:
                    attempt_rows = _query("""
                        SELECT ta.*
                        FROM test_attempts ta
                        ORDER BY ta.created_at DESC LIMIT 200
                    """)
            else:
                if requested_id:
                    attempt_rows = _query("""
                        SELECT ta.*
                        FROM test_attempts ta
                        WHERE ta.user_id = %s AND ta.id = %s LIMIT 1
                    """, [request.user.id, requested_id])
                else:
                    attempt_rows = _query("""
                        SELECT ta.*
                        FROM test_attempts ta
                        WHERE ta.user_id = %s
                        ORDER BY ta.created_at DESC LIMIT 200
                    """, [request.user.id])
            if not attempt_rows:
                if requested_id:
                    return _api_error("Attempt not found.", 404)
                return Response([])

            ids = [str(row["id"]) for row in attempt_rows]
            placeholders = ", ".join(["%s"] * len(ids))
            response_rows = _query(f"""
                SELECT sr.attempt_id, sr.question_id, sr.selected_option,
                       sr.correct_answer_index, sr.is_correct, sr.time_spent_seconds,
                       sr.marks_awarded, sr.is_marked_for_review,
                       q.question_text, q.option_a, q.option_b,
                       q.option_c, q.option_d, q.explanation, q.difficulty, q.marks,
                       s.id AS subject_id, s.name AS subject_name
                FROM student_responses sr
                LEFT JOIN questions q ON q.id = sr.question_id
                LEFT JOIN subjects s ON s.id = q.subject_id
                WHERE sr.attempt_id IN ({placeholders})
                ORDER BY sr.id ASC
            """, ids)
            responses_by_attempt = {}
            for row in response_rows:
                responses_by_attempt.setdefault(str(row["attempt_id"]), []).append(row)

            return Response([
                _format_attempt(row, responses_by_attempt.get(str(row["id"]), []))
                for row in attempt_rows
            ])
        except DatabaseError as error:
            return _database_error(error)

    body = request.data
    if not isinstance(body, dict):
        return _api_error("A JSON object is required.")
    exam_id = _clean(body.get("examId"))
    paper_name = _clean(body.get("paperName"))
    draft_id = _clean(body.get("attemptId") or body.get("draftId"))
    submitted_responses = body.get("responses")
    if not exam_id or not draft_id or not isinstance(submitted_responses, list) or not submitted_responses:
        return _api_error("examId, attemptId and at least one response are required.")
    if len(submitted_responses) > 500:
        return _api_error("A test cannot contain more than 500 responses.")

    question_ids = []
    normalized_responses = []
    try:
        existing_attempt = _query("""
            SELECT * FROM test_attempts
            WHERE source_draft_id = %s AND user_id = %s LIMIT 1
        """, [draft_id, request.user.id])
        if existing_attempt:
            return Response({
                "success": True,
                "attempt": _load_attempt_result(existing_attempt[0]),
            })

        for item in submitted_responses:
            if not isinstance(item, dict):
                return _api_error("Each response must be an object.")
            question_id = _clean(item.get("questionId"))
            if not question_id or question_id in question_ids:
                return _api_error("Question IDs must be present and unique.")
            question_ids.append(question_id)
            selected = item.get("selectedOption")
            if selected is not None and (
                isinstance(selected, bool) or not isinstance(selected, int) or selected not in range(4)
            ):
                return _api_error("Selected options must be null or an integer from 0 to 3.")
            time_spent = item.get("timeSpentSeconds", 0)
            if isinstance(time_spent, bool) or not isinstance(time_spent, int) or time_spent < 0:
                return _api_error("Time spent must be a non-negative integer.")
            marked_for_review = item.get("isMarkedForReview", False)
            if not isinstance(marked_for_review, bool):
                return _api_error("Marked-for-review status must be a boolean.")
            normalized_responses.append({
                "questionId": question_id,
                "selectedOption": selected,
                "timeSpentSeconds": time_spent,
                "isMarkedForReview": marked_for_review,
            })

        exam_rows = _query(
            "SELECT id, title FROM exams WHERE id = %s LIMIT 1",
            [exam_id],
        )
        if not exam_rows:
            return _api_error("The selected exam does not exist.", 404)

        subject_id = _clean(body.get("subjectId")) or None
        placeholders = ", ".join(["%s"] * len(question_ids))
        question_params = [exam_id, *question_ids]
        subject_filter = ""
        if subject_id:
            subject_filter = " AND q.subject_id = %s"
            question_params.append(subject_id)
        if paper_name:
            subject_filter += " AND q.paper_name = %s"
            question_params.append(paper_name)
        question_rows = _query(f"""
            SELECT q.id, q.exam_id, q.subject_id, q.question_text,
                   q.option_a, q.option_b, q.option_c, q.option_d,
                   q.correct_answer_index, q.explanation, q.difficulty,
                   q.marks, q.negative_marks, s.name AS subject_name
            FROM questions q
            LEFT JOIN subjects s ON s.id = q.subject_id
            WHERE q.exam_id = %s AND q.id IN ({placeholders}){subject_filter}
        """, question_params)
        questions_by_id = {str(row["id"]): row for row in question_rows}
        if len(questions_by_id) != len(question_ids):
            return _api_error("One or more submitted questions do not belong to this test.", 400)

        available_sql = "SELECT id FROM questions WHERE exam_id = %s"
        available_params = [exam_id]
        if subject_id:
            available_sql += " AND subject_id = %s"
            available_params.append(subject_id)
        if paper_name:
            available_sql += " AND paper_name = %s"
            available_params.append(paper_name)
        available_ids = {
            str(row["id"]) for row in _query(available_sql, available_params)
        }
        if set(question_ids) != available_ids:
            return _api_error("The submitted question set does not match this test.", 400)
        owned_draft = _query("""
                SELECT id, question_ids, expires_at, created_at, updated_at
                FROM attempt_drafts
                WHERE id = %s AND user_id = %s AND exam_id = %s
                  AND (subject_id = %s OR (subject_id IS NULL AND %s IS NULL))
                LIMIT 1 FOR UPDATE
            """, [
                draft_id, request.user.id, exam_id, subject_id, subject_id, paper_name,
            ])
        if not owned_draft:
            existing_attempt = _query("""
                SELECT * FROM test_attempts
                WHERE source_draft_id = %s AND user_id = %s LIMIT 1 FOR UPDATE
            """, [draft_id, request.user.id])
            if existing_attempt:
                return Response({
                    "success": True,
                    "attempt": _load_attempt_result(existing_attempt[0]),
                })
            else:
                return _api_error("The active test draft could not be verified.", 400)
        owned_draft[0] = _attempt_draft_time_fields(owned_draft[0])
        pinned_question_ids = _decode_json(owned_draft[0].get("question_ids"), [])
        if set(map(str, pinned_question_ids)) != set(question_ids):
            return _api_error("Submitted questions do not match the started test.", 400)
        owned_draft[0] = _ensure_attempt_draft_duration(owned_draft[0], request.user.id)
        if not owned_draft[0]:
            return _api_error("The active test draft could not be verified.", 400)

        ordered_questions = [questions_by_id[question_id] for question_id in question_ids]
        from .scoring import calculate_attempt_result

        result = calculate_attempt_result(ordered_questions, normalized_responses)
        duration_seconds = _duration_seconds_for_question_count(len(question_ids))
        server_time_remaining = min(
            duration_seconds,
            max(0, int(owned_draft[0].get("time_remaining") or 0)),
        )
        time_taken = duration_seconds - server_time_remaining

        attempt_id = f"attempt-{uuid.uuid4()}"
        percentile_rows = _query("""
            SELECT COUNT(*) AS total,
                   SUM(CASE WHEN score <= %s THEN 1 ELSE 0 END) AS at_or_below
            FROM test_attempts WHERE exam_id = %s
        """, [result["score"], exam_id])
        comparison_total = int(percentile_rows[0]["total"] or 0)
        percentile = (
            round(float(percentile_rows[0]["at_or_below"] or 0) * 100 / comparison_total, 1)
            if comparison_total else 0
        )
        rank_estimate = (
            f"Compared with {comparison_total} previous attempts"
            if comparison_total else "No comparison data yet"
        )
        exam_title = str(exam_rows[0]["title"])
        subject_name = None
        if subject_id:
            subject_rows = _query(
                "SELECT name FROM subjects WHERE id = %s AND exam_id = %s LIMIT 1",
                [subject_id, exam_id],
            )
            if not subject_rows:
                return _api_error("The selected subject does not belong to this exam.", 400)
            subject_name = str(subject_rows[0]["name"])

        with transaction.atomic():
            _query("""
                INSERT INTO test_attempts (id, user_id, user_name, exam_id, exam_title,
                    subject_id, subject_name, total_questions, attempted_count, correct_count,
                    incorrect_count, skipped_count, marked_review_count, score, max_score,
                    percentage, accuracy_percentage, time_taken_seconds, percentile_rank,
                    rank_estimate, source_draft_id)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, [
                attempt_id, request.user.id, request.user.name, exam_id, exam_title,
                subject_id, subject_name, result["totalQuestions"], result["attemptedCount"],
                result["correctCount"], result["incorrectCount"], result["skippedCount"],
                result["markedReviewCount"], result["score"], result["maxScore"],
                result["percentage"], result["accuracyPercentage"], time_taken,
                percentile, rank_estimate, draft_id,
            ])
            for response in result["responses"]:
                _query("""
                    INSERT INTO student_responses (attempt_id, question_id, selected_option,
                        correct_answer_index, is_correct, is_marked_for_review,
                        time_spent_seconds, marks_awarded)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """, [
                    attempt_id, response["questionId"], response["selectedOption"],
                    response["correctAnswerIndex"], response["isCorrect"],
                    response["isMarkedForReview"],
                    response["timeSpentSeconds"], response["marksAwarded"],
                ])
            _query(
                "DELETE FROM attempt_drafts WHERE id = %s AND user_id = %s",
                [draft_id, request.user.id],
            )

        return Response({
            "success": True,
            "attempt": {
                "id": attempt_id,
                "userId": request.user.id,
                "userName": request.user.name,
                "examId": exam_id,
                "examTitle": exam_title,
                "subjectId": subject_id,
                "subjectName": subject_name,
                "date": __import__("datetime").datetime.now(
                    __import__("datetime").timezone.utc
                ).isoformat(),
                **result,
                "timeTakenSeconds": time_taken,
                "totalDurationSeconds": duration_seconds,
                "percentileRank": percentile,
                "rankEstimate": rank_estimate,
            },
        }, status=201)
    except DatabaseError as error:
        return _database_error(error)
    except (ValueError, TypeError, KeyError) as error:
        return _api_error(str(error), 400)


@api_view(["GET"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def attempt_detail(request, attempt_id):
    try:
        sql = """
            SELECT ta.*
            FROM test_attempts ta
            WHERE ta.id = %s
        """
        params = [attempt_id]
        if not request.user.is_staff:
            sql += " AND ta.user_id = %s"
            params.append(request.user.id)
        rows = _query(sql + " LIMIT 1", params)
        if not rows:
            return _api_error("Attempt not found.", 404)
        return Response(_load_attempt_result(rows[0]))
    except DatabaseError as error:
        return _database_error(error)


@api_view(["GET"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def subject_analytics(request):
    try:
        sql = """
            SELECT s.id AS subject_id, s.name AS subject_name,
                   COUNT(sr.question_id) AS total_questions,
                   SUM(CASE WHEN sr.selected_option IS NOT NULL THEN 1 ELSE 0 END) AS attempted,
                   SUM(CASE WHEN sr.is_correct = TRUE THEN 1 ELSE 0 END) AS correct,
                   SUM(CASE WHEN sr.selected_option IS NOT NULL AND sr.is_correct = FALSE THEN 1 ELSE 0 END) AS incorrect,
                   SUM(CASE WHEN sr.selected_option IS NULL THEN 1 ELSE 0 END) AS skipped,
                   SUM(sr.marks_awarded) AS score, SUM(q.marks) AS max_score,
                   COUNT(DISTINCT ta.id) AS attempt_count
            FROM test_attempts ta
            JOIN student_responses sr ON sr.attempt_id = ta.id
            LEFT JOIN questions q ON q.id = sr.question_id
            LEFT JOIN subjects s ON s.id = q.subject_id
        """
        params = []
        if not request.user.is_staff:
            sql += " WHERE ta.user_id = %s"
            params.append(request.user.id)
        sql += " GROUP BY s.id, s.name ORDER BY s.name"
        rows = _query(sql, params)
        result = []
        for row in rows:
            attempted = int(row.get("attempted") or 0)
            correct = int(row.get("correct") or 0)
            result.append({
                "subjectId": str(row.get("subject_id") or ""),
                "subjectName": str(row.get("subject_name") or "General"),
                "totalQuestions": int(row.get("total_questions") or 0),
                "attempted": attempted,
                "correct": correct,
                "incorrect": int(row.get("incorrect") or 0),
                "skipped": int(row.get("skipped") or 0),
                "score": float(row.get("score") or 0),
                "maxScore": float(row.get("max_score") or 0),
                "accuracy": round(correct * 100 / attempted, 1) if attempted else 0,
                "attemptCount": int(row.get("attempt_count") or 0),
            })
        return Response(result)
    except DatabaseError as error:
        return _database_error(error)


def _decode_json(value, fallback):
    if isinstance(value, (dict, list)):
        return value
    try:
        return json.loads(value)
    except (TypeError, ValueError):
        return fallback


def _attempt_draft_time_fields(row):
    expires_at = row.get("expires_at")
    created_at = row.get("created_at")
    updated_at = row.get("updated_at")
    if expires_at is None or created_at is None:
        return row
    now = timezone.now()
    if timezone.is_naive(expires_at):
        expires_at = timezone.make_aware(expires_at, timezone.get_current_timezone())
    if timezone.is_naive(created_at):
        created_at = timezone.make_aware(created_at, timezone.get_current_timezone())
    if updated_at is not None and timezone.is_naive(updated_at):
        updated_at = timezone.make_aware(updated_at, timezone.get_current_timezone())
    return {
        **row,
        "time_remaining": int((expires_at - now).total_seconds()),
        "allotted_duration_seconds": int((expires_at - created_at).total_seconds()),
        "updated_at_ms": int(updated_at.timestamp() * 1000) if updated_at else 0,
    }


def _format_attempt_draft(row):
    return {
        "id": str(row["id"]),
        "attemptId": str(row["id"]),
        "examId": str(row["exam_id"]),
        "subjectId": str(row["subject_id"]) if row.get("subject_id") is not None else None,
        "paperName": str(row.get("paper_name") or ""),
        "questionIds": _decode_json(row.get("question_ids"), []),
        "questionStates": _decode_json(row.get("question_states"), {}),
        "currentIndex": int(row.get("current_index") or 0),
        "timeRemaining": max(0, int(row.get("time_remaining") or 0)),
        "updatedAtMs": int(row.get("updated_at_ms") or 0),
    }


def _ensure_attempt_draft_duration(row, user_id):
    question_ids = _decode_json(row.get("question_ids"), [])
    duration_seconds = _duration_seconds_for_question_count(len(question_ids))
    allotted_duration_seconds = int(row.get("allotted_duration_seconds") or 0)
    if allotted_duration_seconds == duration_seconds:
        return row

    created_at = row.get("created_at")
    if created_at is None:
        return None
    if timezone.is_naive(created_at):
        created_at = timezone.make_aware(created_at, timezone.get_current_timezone())
    now = timezone.now()
    _query("""
        UPDATE attempt_drafts
        SET expires_at = %s, updated_at = %s
        WHERE id = %s AND user_id = %s
    """, [
        created_at + timedelta(seconds=duration_seconds), now, row["id"], user_id,
    ])
    updated = _query("""
        SELECT id, exam_id, subject_id, paper_name, question_ids,
               question_states, current_index, expires_at, created_at, updated_at
        FROM attempt_drafts
        WHERE id = %s AND user_id = %s
        LIMIT 1
    """, [row["id"], user_id])
    return _attempt_draft_time_fields(updated[0]) if updated else None


def _load_attempt_result(attempt_row):
    rows = _query("""
        SELECT ta.*
        FROM test_attempts ta
        WHERE ta.id = %s LIMIT 1 FOR UPDATE
    """, [attempt_row["id"]])
    if not rows:
        return None
    responses = _query("""
        SELECT sr.attempt_id, sr.question_id, sr.selected_option,
               sr.correct_answer_index, sr.is_correct, sr.is_marked_for_review,
               sr.time_spent_seconds, sr.marks_awarded, q.question_text,
               q.option_a, q.option_b, q.option_c, q.option_d, q.explanation,
               q.difficulty, q.marks, s.id AS subject_id, s.name AS subject_name
        FROM student_responses sr
        LEFT JOIN questions q ON q.id = sr.question_id
        LEFT JOIN subjects s ON s.id = q.subject_id
        WHERE sr.attempt_id = %s ORDER BY sr.id ASC
    """, [attempt_row["id"]])
    return _format_attempt(rows[0], responses)


@api_view(["GET", "POST"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def attempt_drafts(request):
    if request.method == "GET":
        exam_id = _clean(request.query_params.get("examId"))
        subject_id = _clean(request.query_params.get("subjectId")) or None
        paper_name = _clean(request.query_params.get("paperName"))
        if not exam_id:
            return _api_error("examId is required.")
        try:
            rows = _query("""
                SELECT id, exam_id, subject_id, paper_name, question_ids,
                       question_states, current_index, expires_at, created_at, updated_at
                FROM attempt_drafts
                WHERE user_id = %s AND exam_id = %s
                  AND (subject_id = %s OR (subject_id IS NULL AND %s IS NULL))
                  AND paper_name = %s
                ORDER BY updated_at DESC LIMIT 1
            """, [request.user.id, exam_id, subject_id, subject_id, paper_name])
            if not rows:
                return Response({"draft": None})
            draft = _ensure_attempt_draft_duration(
                _attempt_draft_time_fields(rows[0]), request.user.id
            )
            return Response({"draft": _format_attempt_draft(draft) if draft else None})
        except DatabaseError as error:
            return _database_error(error)

    body = request.data
    exam_id = _clean(body.get("examId"))
    subject_id = _clean(body.get("subjectId")) or None
    paper_name = _clean(body.get("paperName"))
    if not exam_id:
        return _api_error("examId is required.")
    try:
        if subject_id is not None and not _query(
            "SELECT id FROM subjects WHERE id = %s AND exam_id = %s LIMIT 1",
            [subject_id, exam_id],
        ):
            return _api_error("The selected subject does not belong to this exam.", 400)
        exam_rows = _query(
            "SELECT id FROM exams WHERE id = %s LIMIT 1", [exam_id]
        )
        if not exam_rows:
            return _api_error("The selected exam does not exist.", 404)
        question_sql = "SELECT id FROM questions WHERE exam_id = %s"
        question_params = [exam_id]
        if subject_id:
            question_sql += " AND subject_id = %s"
            question_params.append(subject_id)
        if paper_name:
            question_sql += " AND paper_name = %s"
            question_params.append(paper_name)
        question_rows = _query(question_sql + " ORDER BY created_at ASC, id ASC", question_params)
        question_ids = [str(row["id"]) for row in question_rows]
        if not question_ids:
            return _api_error("No questions are available for this test.", 404)
        if len(question_ids) > 500:
            return _api_error("A test cannot contain more than 500 questions.")

        duration_seconds = _duration_seconds_for_question_count(len(question_ids))
        draft_id = f"draft-{uuid.uuid4()}"
        initial_states = {
            question_id: {
                "selectedOption": None,
                "isMarkedForReview": False,
                "isVisited": index == 0,
                "timeSpentSeconds": 0,
            }
            for index, question_id in enumerate(question_ids)
        }
        _query("""
            INSERT INTO attempt_drafts
                (id, user_id, exam_id, subject_id, paper_name, question_ids,
                 question_states, current_index, expires_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 0,
                    %s)
        """, [
            draft_id, request.user.id, exam_id, subject_id, paper_name,
            json.dumps(question_ids), json.dumps(initial_states),
            timezone.now() + timedelta(seconds=duration_seconds),
        ])
        return Response({
            "draft": {
                "id": draft_id,
                "attemptId": draft_id,
                "examId": exam_id,
                "subjectId": subject_id,
                "paperName": paper_name,
                "questionIds": question_ids,
                "questionStates": initial_states,
                "currentIndex": 0,
                "timeRemaining": duration_seconds,
                "updatedAtMs": int(time.time() * 1000),
            }
        }, status=201)
    except DatabaseError as error:
        return _database_error(error)


@api_view(["GET", "PUT", "DELETE"])
@authentication_classes([PlatformSessionAuthentication])
@permission_classes([IsAuthenticated])
def attempt_draft_detail(request, draft_id):
    try:
        rows = _query("""
            SELECT id, exam_id, subject_id, paper_name, question_ids,
                   question_states, current_index, expires_at, created_at, updated_at
            FROM attempt_drafts
            WHERE id = %s AND user_id = %s
            LIMIT 1
        """, [draft_id, request.user.id])
        if not rows:
            return _api_error("This test draft is no longer available.", 404)
        if request.method == "DELETE":
            _query("DELETE FROM attempt_drafts WHERE id = %s AND user_id = %s", [
                draft_id, request.user.id,
            ])
            return Response({"success": True})
        draft_row = _ensure_attempt_draft_duration(
            _attempt_draft_time_fields(rows[0]), request.user.id
        )
        if not draft_row:
            return _api_error("This test draft is no longer available.", 404)
        draft = _format_attempt_draft(draft_row)
        if request.method == "GET":
            return Response({"draft": draft})
        if draft["timeRemaining"] <= 0:
            return _api_error("The test time has expired.", 410)

        body = request.data
        question_ids = draft["questionIds"]
        states = body.get("questionStates")
        current_index = body.get("currentIndex")
        if not isinstance(states, dict) or set(states) - set(question_ids):
            return _api_error("Draft responses contain an invalid question.")
        if isinstance(current_index, bool) or not isinstance(current_index, int):
            return _api_error("The current question index is invalid.")
        if current_index < 0 or current_index >= len(question_ids):
            return _api_error("The current question index is outside this test.")
        normalized_states = {}
        for question_id, state in states.items():
            if not isinstance(state, dict):
                return _api_error("Each saved response must be an object.")
            selected = state.get("selectedOption")
            if selected is not None and (
                isinstance(selected, bool) or not isinstance(selected, int) or selected not in range(4)
            ):
                return _api_error("Selected options must be null or an integer from 0 to 3.")
            spent = state.get("timeSpentSeconds", 0)
            if isinstance(spent, bool) or not isinstance(spent, int) or spent < 0:
                return _api_error("Time spent must be a non-negative integer.")
            marked_for_review = state.get("isMarkedForReview", False)
            visited = state.get("isVisited", False)
            if not isinstance(marked_for_review, bool) or not isinstance(visited, bool):
                return _api_error("Question status values must be booleans.")
            normalized_states[question_id] = {
                "selectedOption": selected,
                "isMarkedForReview": marked_for_review,
                "isVisited": visited,
                "timeSpentSeconds": spent,
            }
        _query("""
            UPDATE attempt_drafts
            SET question_states = %s, current_index = %s, updated_at = CURRENT_TIMESTAMP
            WHERE id = %s AND user_id = %s AND expires_at > %s
        """, [
            json.dumps(normalized_states), current_index, draft_id, request.user.id,
            timezone.now(),
        ])
        updated = _query("""
            SELECT id, exam_id, subject_id, paper_name, question_ids,
                   question_states, current_index, expires_at, created_at, updated_at
            FROM attempt_drafts
            WHERE id = %s AND user_id = %s
            LIMIT 1
        """, [draft_id, request.user.id])
        if not updated:
            return _api_error("The test time has expired.", 410)
        return Response({
            "draft": _format_attempt_draft(_attempt_draft_time_fields(updated[0]))
        })
    except DatabaseError as error:
        return _database_error(error)


def _format_attempt(row, stored_responses):
    grouped = {}
    responses = []
    for item in stored_responses:
        subject_id = str(item.get("subject_id") or "")
        subject_name = str(item.get("subject_name") or "General")
        subject = grouped.setdefault(subject_id, {
            "subjectId": subject_id,
            "subjectName": subject_name,
            "totalQuestions": 0,
            "attempted": 0,
            "correct": 0,
            "incorrect": 0,
            "skipped": 0,
            "score": 0.0,
            "maxScore": 0.0,
        })
        marks_awarded = float(item.get("marks_awarded") or 0)
        question_marks = float(item.get("marks") or 0)
        subject["totalQuestions"] += 1
        subject["maxScore"] += question_marks
        subject["score"] += marks_awarded
        selected = item.get("selected_option")
        is_correct = bool(item.get("is_correct"))
        if selected is None:
            subject["skipped"] += 1
        else:
            subject["attempted"] += 1
            subject["correct" if is_correct else "incorrect"] += 1
        responses.append({
            "questionId": str(item["question_id"]),
            "questionText": item.get("question_text") or "",
            "options": [
                item.get("option_a") or "", item.get("option_b") or "",
                item.get("option_c") or "", item.get("option_d") or "",
            ],
            "selectedOption": int(selected) if selected is not None else None,
            "correctAnswerIndex": int(item.get("correct_answer_index") or 0),
            "isCorrect": is_correct,
            "isMarkedForReview": bool(item.get("is_marked_for_review")),
            "explanation": item.get("explanation") or "",
            "subjectId": subject_id,
            "subjectName": subject_name,
            "difficulty": item.get("difficulty") or "Medium",
            "marksAwarded": marks_awarded,
            "timeSpentSeconds": int(item.get("time_spent_seconds") or 0),
        })
    for subject in grouped.values():
        subject["score"] = round(subject["score"], 2)
        subject["maxScore"] = round(subject["maxScore"], 2)
        subject["accuracy"] = (
            round(subject["correct"] * 100 / subject["attempted"], 1)
            if subject["attempted"] else 0
        )
    created = row["created_at"]
    return {
        "id": str(row["id"]),
        "userId": str(row["user_id"]),
        "userName": str(row["user_name"]),
        "examId": str(row["exam_id"]),
        "examTitle": str(row["exam_title"]),
        "subjectId": row.get("subject_id"),
        "subjectName": row.get("subject_name"),
        "date": created.isoformat() if hasattr(created, "isoformat") else str(created),
        "totalQuestions": int(row["total_questions"]),
        "attemptedCount": int(row["attempted_count"]),
        "correctCount": int(row["correct_count"]),
        "incorrectCount": int(row["incorrect_count"]),
        "skippedCount": int(row["skipped_count"]),
        "markedReviewCount": int(row.get("marked_review_count") or 0),
        "score": float(row["score"]),
        "maxScore": float(row["max_score"]),
        "percentage": float(row["percentage"]),
        "accuracyPercentage": float(row["accuracy_percentage"]),
        "timeTakenSeconds": int(row["time_taken_seconds"]),
        "totalDurationSeconds": _duration_seconds_for_question_count(row["total_questions"]),
        "percentileRank": float(row.get("percentile_rank") or 0),
        "rankEstimate": str(row.get("rank_estimate") or ""),
        "subjectBreakdowns": list(grouped.values()),
        "responses": responses,
    }
