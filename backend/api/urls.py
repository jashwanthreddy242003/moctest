from django.urls import path

from . import views


urlpatterns = [
    path("auth/register", views.register),
    path("auth/login", views.login),
    path("auth/logout", views.logout),
    path("auth/me", views.current_user),
    path("auth/csrf", views.csrf_token),
    path("auth/google", views.google_login),
    path("auth/facebook", views.facebook_login),
    path("db-status", views.db_status),
    path("db/schema-sql", views.schema_sql),
    path("db/init", views.initialize_database),
    path("db-counts", views.db_counts),
    path("exams", views.exams),
    path("exams/<str:exam_id>", views.exam_detail),
    path("subjects", views.subjects),
    path("subjects/<str:subject_id>", views.subject_detail),
    path("questions", views.questions),
    path("questions/bulk", views.bulk_questions),
    path("questions/bulk-delete", views.bulk_delete_questions),
    path("questions/<str:question_id>", views.question_detail),
    path("exams/<str:exam_id>/questions", views.exam_questions),
    path("previous-papers", views.previous_papers),
    path("previous-papers/<str:paper_id>", views.previous_paper_detail),
    path("topics", views.topics),
    path("tricks", views.tricks),
    path("tricks/<str:trick_id>", views.trick_detail),
    path("tests/create", views.create_test),
    path("attempts", views.attempts),
    path("attempts/<str:attempt_id>", views.attempt_detail),
    path("analytics/subjects", views.subject_analytics),
    path("attempt-drafts", views.attempt_drafts),
    path("attempt-drafts/<str:draft_id>", views.attempt_draft_detail),
]
