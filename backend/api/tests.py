from datetime import timedelta
from types import SimpleNamespace
from unittest.mock import MagicMock, Mock, patch

from django.test import Client, SimpleTestCase
from django.urls import resolve
from django.utils import timezone
from rest_framework.test import APIRequestFactory, force_authenticate

from .authentication import PlatformSessionAuthentication, PlatformUser
from .scoring import calculate_attempt_result
from . import views


class QuestionRouteTests(SimpleTestCase):
    def test_bulk_questions_route_is_not_captured_as_a_question_id(self):
        match = resolve("/api/questions/bulk")

        self.assertEqual(match.func, views.bulk_questions)

    def test_bulk_upload_keeps_selected_exam_and_subject_in_competitive_exams(self):
        request = APIRequestFactory().post(
            "/api/questions/bulk",
            {
                "questions": [{
                    "examId": "exam-tg-eapcet-bipc",
                    "subjectId": "sub-tg-botany",
                    "examName": "TG EAPCET Agriculture & Pharmacy (BiPC) Mock Test",
                    "subjectName": "Botany",
                    "questionText": "Sample question",
                    "optionA": "A",
                    "optionB": "B",
                    "optionC": "C",
                    "optionD": "D",
                    "correctOption": "A",
                }],
            },
            format="json",
        )
        force_authenticate(
            request,
            user=PlatformUser("admin-1", "Admin", "admin@example.com", "admin"),
        )
        cursor = Mock()
        connection = MagicMock()
        connection.cursor.return_value.__enter__.return_value = cursor

        with (
            patch("api.views.connection", connection),
            patch("api.views.transaction.atomic"),
        ):
            response = views.bulk_questions(request)

        self.assertEqual(response.status_code, 200)
        exam_sql, exam_params = cursor.execute.call_args_list[0].args
        question_sql, question_params = cursor.execute.call_args_list[2].args
        self.assertIn("'cat-competitive', 'Competitive Exams'", exam_sql)
        self.assertNotIn("Imported Exams", exam_sql)
        self.assertEqual(exam_params[0], "exam-tg-eapcet-bipc")
        self.assertEqual(question_params[1:3], ["exam-tg-eapcet-bipc", "sub-tg-botany"])

    def test_bulk_delete_removes_questions_only_for_the_selected_subject(self):
        request = APIRequestFactory().post(
            "/api/questions/bulk-delete",
            {"subjectId": "sub-tg-botany"},
            format="json",
        )
        force_authenticate(
            request,
            user=PlatformUser("admin-1", "Admin", "admin@example.com", "admin"),
        )
        cursor = Mock()
        cursor.fetchone.return_value = ("sub-tg-botany",)
        cursor.rowcount = 3
        connection = MagicMock()
        connection.cursor.return_value.__enter__.return_value = cursor

        with patch("api.views.connection", connection):
            response = views.bulk_delete_questions(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["deletedCount"], 3)
        self.assertEqual(cursor.execute.call_args_list[1].args, (
            "DELETE FROM questions WHERE subject_id = %s",
            ["sub-tg-botany"],
        ))

    def test_exam_delete_reports_missing_exam_instead_of_succeeding(self):
        request = APIRequestFactory().delete("/api/exams/missing-exam")
        force_authenticate(
            request,
            user=PlatformUser("admin-1", "Admin", "admin@example.com", "admin"),
        )
        cursor = Mock()
        cursor.rowcount = 0
        connection = MagicMock()
        connection.cursor.return_value.__enter__.return_value = cursor

        with patch("api.views.connection", connection):
            response = views.exam_detail(request, "missing-exam")

        self.assertEqual(response.status_code, 404)


class PlatformAuthenticationTests(SimpleTestCase):
    def test_registration_accepts_csrf_from_the_vite_origin(self):
        client = Client(enforce_csrf_checks=True)
        csrf_response = client.get("/api/auth/csrf")
        csrf_token = csrf_response.json()["csrfToken"]

        response = client.post(
            "/api/auth/register",
            data="{}",
            content_type="application/json",
            HTTP_X_CSRFTOKEN=csrf_token,
            HTTP_ORIGIN="http://localhost:5173",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("Name, email and password are required", response.json()["error"])

    def test_platform_session_resolves_user_and_role_from_database(self):
        cursor = Mock()
        cursor.fetchone.return_value = ("student-1", "Student", "student@example.com", "student")
        connection = MagicMock()
        connection.cursor.return_value.__enter__.return_value = cursor
        request = SimpleNamespace(
            _request=SimpleNamespace(session={"platform_user_id": "student-1"}),
            method="GET",
        )

        with patch("api.authentication.connection", connection):
            user, auth = PlatformSessionAuthentication().authenticate(request)

        self.assertIsNone(auth)
        self.assertEqual(user.id, "student-1")
        self.assertFalse(user.is_staff)

    def test_student_cannot_access_admin_only_endpoint(self):
        request = APIRequestFactory().get("/api/db-status")
        force_authenticate(
            request,
            user=PlatformUser("student-1", "Student", "student@example.com", "student"),
        )

        response = views.db_status(request)

        self.assertEqual(response.status_code, 403)

    def test_student_question_payload_keeps_database_ids_and_hides_answer_key(self):
        request = APIRequestFactory().get("/api/questions")
        force_authenticate(
            request,
            user=PlatformUser("student-1", "Student", "student@example.com", "student"),
        )
        question = {
            "id": 7,
            "exam_id": "exam_from_database",
            "subject_id": "subject_from_database",
            "correct_answer_index": 2,
            "explanation": "Private until submission",
        }

        with patch("api.views._query", return_value=[question]):
            response = views.questions(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["exam_id"], "exam_from_database")
        self.assertEqual(response.data[0]["subject_id"], "subject_from_database")
        self.assertNotIn("correct_answer_index", response.data[0])
        self.assertNotIn("explanation", response.data[0])

    def test_student_attempt_query_is_scoped_to_session_user(self):
        request = APIRequestFactory().get("/api/attempts")
        force_authenticate(
            request,
            user=PlatformUser("student-1", "Student", "student@example.com", "student"),
        )

        with patch("api.views._query", return_value=[]) as query:
            response = views.attempts(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, [])
        sql, params = query.call_args.args
        self.assertIn("WHERE ta.user_id = %s", sql)
        self.assertEqual(params, ["student-1"])

    def test_registration_never_accepts_a_client_supplied_admin_role(self):
        class FakeSession(dict):
            def cycle_key(self):
                self["cycled"] = True

            def set_expiry(self, seconds):
                self["expiry"] = seconds

        request = APIRequestFactory().post(
            "/api/auth/register",
            {
                "name": "Student",
                "email": "student@example.com",
                "password": "secure-password",
                "role": "admin",
            },
            format="json",
        )
        request.session = FakeSession()

        with (
            patch("api.views._check_csrf", return_value=None),
            patch("api.views._query", side_effect=[[], []]),
        ):
            response = views.register(request)

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["user"]["role"], "student")
        self.assertTrue(request.session["cycled"])
        self.assertEqual(request.session["expiry"], views.SESSION_DURATION_SECONDS)


class AttemptScoringTests(SimpleTestCase):
    def test_scoring_uses_question_keys_and_applies_negative_marks(self):
        questions = [
            {
                "id": "q1",
                "correct_answer_index": 1,
                "marks": 2,
                "negative_marks": 0.5,
                "subject_id": "s1",
                "subject_name": "Math",
                "question_text": "Question 1",
                "option_a": "A",
                "option_b": "B",
                "option_c": "C",
                "option_d": "D",
            },
            {
                "id": "q2",
                "correct_answer_index": 0,
                "marks": 2,
                "negative_marks": 0.5,
                "subject_id": "s1",
                "subject_name": "Math",
                "question_text": "Question 2",
                "option_a": "A",
                "option_b": "B",
                "option_c": "C",
                "option_d": "D",
            },
            {
                "id": "q3",
                "correct_answer_index": 3,
                "marks": 2,
                "negative_marks": 0.5,
                "subject_id": "s1",
                "subject_name": "Math",
                "question_text": "Question 3",
                "option_a": "A",
                "option_b": "B",
                "option_c": "C",
                "option_d": "D",
            },
        ]
        responses = [
            {"questionId": "q1", "selectedOption": 1, "timeSpentSeconds": 5},
            {"questionId": "q2", "selectedOption": 2, "timeSpentSeconds": 7},
            {"questionId": "q3", "selectedOption": None, "timeSpentSeconds": 0},
        ]

        result = calculate_attempt_result(questions, responses)

        self.assertEqual(result["score"], 1.5)
        self.assertEqual(result["maxScore"], 6.0)
        self.assertEqual(result["percentage"], 25.0)
        self.assertEqual(result["accuracyPercentage"], 50.0)
        self.assertEqual(result["correctCount"], 1)
        self.assertEqual(result["incorrectCount"], 1)
        self.assertEqual(result["skippedCount"], 1)


class AttemptDraftPersistenceTests(SimpleTestCase):
    def setUp(self):
        self.user = PlatformUser("student-1", "Student", "student@example.com", "student")

    def test_upgrades_an_existing_draft_to_the_new_duration_without_resetting_elapsed_time(self):
        question_ids = [f"q-{index}" for index in range(160)]
        created_at = timezone.now() - timedelta(seconds=60)
        legacy_draft = {
            "id": "draft-old",
            "exam_id": "exam-1",
            "subject_id": None,
            "paper_name": "",
            "question_ids": question_ids,
            "question_states": {},
            "current_index": 0,
            "expires_at": created_at + timedelta(seconds=600),
            "created_at": created_at,
            "updated_at": created_at,
            "allotted_duration_seconds": 600,
        }
        upgraded_draft = {
            **legacy_draft,
            "expires_at": created_at + timedelta(seconds=9660),
            "updated_at": timezone.now(),
            "allotted_duration_seconds": 9660,
        }
        request = APIRequestFactory().get(
            "/api/attempt-drafts?examId=exam-1",
            {"examId": "exam-1"},
        )
        force_authenticate(request, user=self.user)
        with patch("api.views._query", side_effect=[
            [legacy_draft],
            [],
            [upgraded_draft],
        ]) as query:
            response = views.attempt_drafts(request)

        self.assertEqual(response.status_code, 200)
        self.assertAlmostEqual(response.data["draft"]["timeRemaining"], 9600, delta=1)
        update_params = query.call_args_list[1].args[1]
        self.assertEqual(update_params[0], created_at + timedelta(seconds=9660))
        self.assertEqual(update_params[2:], ["draft-old", "student-1"])
        self.assertIn("expires_at = %s", query.call_args_list[1].args[0])

    def test_postgresql_upserts_use_excluded_values(self):
        with patch("api.views.connection", SimpleNamespace(vendor="postgresql")):
            clause = views._upsert_clause(["title", "category_name"])

        self.assertEqual(
            clause,
            "ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, "
            "category_name = EXCLUDED.category_name",
        )

    def test_creates_draft_from_questions_matching_the_requested_paper(self):
        request = APIRequestFactory().post(
            "/api/attempt-drafts",
            {"examId": "exam-1", "paperName": "Paper 2024"},
            format="json",
        )
        force_authenticate(request, user=self.user)
        with patch("api.views._query", side_effect=[
            [{"id": "exam-1"}],
            [{"id": "q1"}, {"id": "q2"}],
            [],
        ]) as query:
            response = views.attempt_drafts(request)

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["draft"]["questionIds"], ["q1", "q2"])
        self.assertEqual(response.data["draft"]["timeRemaining"], 180)
        self.assertIn("paper_name = %s", query.call_args_list[1].args[0])
        self.assertEqual(query.call_args_list[1].args[1], ["exam-1", "Paper 2024"])

    def test_does_not_create_a_draft_when_the_selected_test_has_no_questions(self):
        request = APIRequestFactory().post(
            "/api/attempt-drafts",
            {"examId": "exam-1", "paperName": "Missing paper"},
            format="json",
        )
        force_authenticate(request, user=self.user)
        with patch("api.views._query", side_effect=[
            [{"id": "exam-1"}],
            [],
        ]) as query:
            response = views.attempt_drafts(request)

        self.assertEqual(response.status_code, 404)
        self.assertEqual(query.call_count, 2)

    def test_rejects_invalid_saved_answer_values(self):
        request = APIRequestFactory().put(
            "/api/attempt-drafts/draft-1",
            {
                "currentIndex": 0,
                "questionStates": {
                    "q1": {"selectedOption": 4, "timeSpentSeconds": 0}
                },
            },
            format="json",
        )
        force_authenticate(request, user=self.user)
        with patch("api.views._query", return_value=[{
            "id": "draft-1",
            "exam_id": "exam-1",
            "subject_id": None,
            "paper_name": "",
            "question_ids": ["q1"],
            "question_states": {},
            "current_index": 0,
            "time_remaining": 60,
            "allotted_duration_seconds": 120,
            "updated_at_ms": 1000,
        }]) as query:
            response = views.attempt_draft_detail(request, "draft-1")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(query.call_count, 1)


class ExamDurationTests(SimpleTestCase):
    def test_duration_is_one_minute_per_question_plus_one_extra_minute(self):
        for question_count, expected_seconds in ((10, 660), (60, 3660), (160, 9660)):
            with self.subTest(question_count=question_count):
                self.assertEqual(
                    views._duration_seconds_for_question_count(question_count),
                    expected_seconds,
                )

    def test_attempt_result_duration_uses_question_count_not_old_exam_duration(self):
        result = views._format_attempt({
            "id": "attempt-1",
            "user_id": "student-1",
            "user_name": "Student",
            "exam_id": "exam-1",
            "exam_title": "Exam",
            "subject_id": None,
            "subject_name": None,
            "total_questions": 1,
            "attempted_count": 1,
            "correct_count": 1,
            "incorrect_count": 0,
            "skipped_count": 0,
            "score": 1,
            "max_score": 1,
            "percentage": 100,
            "accuracy_percentage": 100,
            "time_taken_seconds": 5,
            "total_duration_seconds": 60,
            "created_at": "2026-01-01T00:00:00",
        }, [])

        self.assertEqual(result["totalDurationSeconds"], 120)


class AttemptSubmissionSecurityTests(SimpleTestCase):
    def setUp(self):
        self.user = PlatformUser("student-1", "Student", "student@example.com", "student")

    def test_submission_requires_the_server_started_attempt_id(self):
        request = APIRequestFactory().post(
            "/api/attempts",
            {"examId": "exam-1", "responses": [{"questionId": "q1", "selectedOption": 0}]},
            format="json",
        )
        force_authenticate(request, user=self.user)
        with patch("api.views._query") as query, patch("api.views.transaction.atomic"):
            response = views.attempts(request)

        self.assertEqual(response.status_code, 400)
        query.assert_not_called()

    def test_replayed_attempt_id_returns_the_original_result(self):
        attempt = {
            "id": "attempt-1",
            "user_id": "student-1",
            "user_name": "Student",
            "exam_id": "exam-1",
            "exam_title": "Exam",
            "subject_id": None,
            "subject_name": None,
            "total_questions": 1,
            "attempted_count": 1,
            "correct_count": 1,
            "incorrect_count": 0,
            "skipped_count": 0,
            "marked_review_count": 0,
            "score": 2,
            "max_score": 2,
            "percentage": 100,
            "accuracy_percentage": 100,
            "time_taken_seconds": 5,
            "total_duration_seconds": 60,
            "percentile_rank": 100,
            "rank_estimate": "Top",
            "created_at": "2026-01-01T00:00:00",
        }
        request = APIRequestFactory().post(
            "/api/attempts",
            {
                "examId": "exam-1",
                "attemptId": "draft-1",
                "responses": [{"questionId": "q1", "selectedOption": 0}],
            },
            format="json",
        )
        force_authenticate(request, user=self.user)
        with (
            patch("api.views._query", side_effect=[
                [attempt],
                [attempt],
                [],
            ]) as query,
            patch("api.views.transaction.atomic"),
        ):
            response = views.attempts(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["attempt"]["id"], "attempt-1")
        self.assertEqual(query.call_count, 3)

    def test_retry_after_draft_consumption_reads_the_committed_attempt(self):
        question = {
            "id": "q1",
            "exam_id": "exam-1",
            "subject_id": "subject-1",
            "question_text": "Question",
            "option_a": "A",
            "option_b": "B",
            "option_c": "C",
            "option_d": "D",
            "correct_answer_index": 0,
            "marks": 1,
            "negative_marks": 0,
            "subject_name": "Math",
        }
        request = APIRequestFactory().post(
            "/api/attempts",
            {
                "examId": "exam-1",
                "attemptId": "draft-1",
                "responses": [{"questionId": "q1", "selectedOption": 0}],
            },
            format="json",
        )
        force_authenticate(request, user=self.user)
        with (
            patch("api.views._query", side_effect=[
                [],
                [{"id": "exam-1", "title": "Exam", "duration_minutes": 30}],
                [question],
                [{"id": "q1"}],
                [],
                [{"id": "attempt-1"}],
            ]) as query,
            patch("api.views._load_attempt_result", return_value={"id": "attempt-1"}),
            patch("api.views.transaction.atomic"),
        ):
            response = views.attempts(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["attempt"]["id"], "attempt-1")
        self.assertIn("FOR UPDATE", query.call_args_list[5].args[0])

    def test_individual_result_lookup_is_scoped_to_the_authenticated_student(self):
        request = APIRequestFactory().get("/api/attempts/attempt-other")
        force_authenticate(request, user=self.user)
        with patch("api.views._query", return_value=[]) as query:
            response = views.attempt_detail(request, "attempt-other")

        self.assertEqual(response.status_code, 404)
        sql, params = query.call_args.args
        self.assertIn("ta.user_id = %s", sql)
        self.assertEqual(params, ["attempt-other", "student-1"])


class SubjectAnalyticsTests(SimpleTestCase):
    def test_student_subject_analytics_uses_persisted_attempts_and_is_user_scoped(self):
        request = APIRequestFactory().get("/api/analytics/subjects")
        force_authenticate(
            request,
            user=PlatformUser("student-1", "Student", "student@example.com", "student"),
        )
        with patch("api.views._query", return_value=[{
            "subject_id": "subject-1",
            "subject_name": "Mathematics",
            "total_questions": 3,
            "attempted": 2,
            "correct": 1,
            "incorrect": 1,
            "skipped": 1,
            "score": 1.5,
            "max_score": 3,
            "attempt_count": 1,
        }]) as query:
            response = views.subject_analytics(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["accuracy"], 50.0)
        self.assertEqual(response.data[0]["totalQuestions"], 3)
        self.assertIn("WHERE ta.user_id = %s", query.call_args.args[0])
        self.assertEqual(query.call_args.args[1], ["student-1"])
