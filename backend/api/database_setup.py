import csv
import csv
import hashlib
import os
import re
import uuid

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.db import connection, transaction


def initialize_postgresql_database():
    if connection.vendor != "postgresql":
        raise RuntimeError("The PostgreSQL schema can only be initialized on PostgreSQL.")

    schema_path = settings.PROJECT_ROOT / "schema_postgres.sql"
    if not schema_path.is_file():
        raise FileNotFoundError(f"{schema_path.name} not found in project root.")

    schema = re.sub(r"/\*[\s\S]*?\*/", "", schema_path.read_text(encoding="utf-8"))
    schema = re.sub(r"(?m)^\s*--.*$", "", schema)
    statements = [part.strip() for part in schema.split(";") if part.strip()]
    with transaction.atomic():
        with connection.cursor() as cursor:
            for statement in statements:
                cursor.execute(statement)
            for table, column, definition in (
                ("questions", "topic_name", "VARCHAR(128) DEFAULT ''"),
                ("questions", "question_year", "INT DEFAULT NULL"),
                ("questions", "paper_name", "VARCHAR(255) DEFAULT ''"),
                ("questions", "source", "VARCHAR(32) NOT NULL DEFAULT 'Practice'"),
                ("test_attempts", "source_draft_id", "VARCHAR(64) DEFAULT NULL"),
                ("student_responses", "is_marked_for_review", "BOOLEAN NOT NULL DEFAULT FALSE"),
            ):
                cursor.execute(
                    f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS {column} {definition}"
                )
            cursor.execute("""
                CREATE UNIQUE INDEX IF NOT EXISTS uq_attempts_source_draft_id
                ON test_attempts(source_draft_id)
            """)


def seed_demo_questions():
    if connection.vendor != "postgresql":
        raise RuntimeError("Demo questions can only be seeded into PostgreSQL.")

    csv_path = settings.PROJECT_ROOT / "ssc_chsl_tier_1_50_questions.csv"
    if not csv_path.is_file():
        raise FileNotFoundError(f"{csv_path.name} not found in project root.")

    with csv_path.open(encoding="utf-8-sig", newline="") as source:
        questions = list(csv.DictReader(source))
    if not questions:
        raise ValueError(f"{csv_path.name} does not contain any questions.")

    exam_id = "exam-ssc-chsl-tier-1"
    exam_name = questions[0]["examName"].strip()
    with transaction.atomic():
        with connection.cursor() as cursor:
            cursor.execute("SELECT id FROM exams WHERE id = %s LIMIT 1", [exam_id])
            if cursor.fetchone():
                return 0
            cursor.execute("""
                INSERT INTO exams (
                    id, title, category_id, category_name, subcategory_name,
                    description, duration_minutes, total_marks, passing_marks,
                    negative_marking_ratio, marks_per_question, difficulty, badge,
                    is_popular
                )
                VALUES (%s, %s, 'cat-competitive', 'Competitive Exams', %s,
                        %s, 60, %s, 20, 0.33, 1, 'Moderate', 'Demo questions', FALSE)
                ON CONFLICT (id) DO UPDATE SET
                    title = EXCLUDED.title,
                    subcategory_name = EXCLUDED.subcategory_name,
                    description = EXCLUDED.description,
                    total_marks = EXCLUDED.total_marks
            """, [
                exam_id, exam_name, exam_name,
                "Sample questions included for the free deployment demo.",
                len(questions),
            ])

            for question in questions:
                subject_name = question["subjectName"].strip()
                subject_slug = re.sub(r"[^a-z0-9]+", "-", subject_name.lower()).strip("-")
                subject_id = f"sub-ssc-chsl-{subject_slug}"
                cursor.execute("""
                    INSERT INTO subjects (id, exam_id, name, description)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (id) DO UPDATE SET
                        exam_id = EXCLUDED.exam_id,
                        name = EXCLUDED.name
                """, [
                    subject_id, exam_id, subject_name,
                    f"Sample {subject_name} questions for {exam_name}",
                ])

                correct_option = question["correctOption"].strip().upper()
                if correct_option not in {"A", "B", "C", "D"}:
                    raise ValueError(
                        f"Invalid correctOption in {csv_path.name}: {correct_option!r}"
                    )
                question_text = question["questionText"].strip()
                question_id = "ssc-" + hashlib.sha256(
                    question_text.encode("utf-8")
                ).hexdigest()[:32]
                cursor.execute("""
                    INSERT INTO questions (
                        id, exam_id, subject_id, question_text, option_a, option_b,
                        option_c, option_d, correct_answer_index, explanation,
                        difficulty, marks, negative_marks, topic_name, question_year,
                        paper_name, source
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
                            %s, '', NULL, '', 'Practice')
                    ON CONFLICT (id) DO UPDATE SET
                        exam_id = EXCLUDED.exam_id,
                        subject_id = EXCLUDED.subject_id,
                        question_text = EXCLUDED.question_text,
                        option_a = EXCLUDED.option_a,
                        option_b = EXCLUDED.option_b,
                        option_c = EXCLUDED.option_c,
                        option_d = EXCLUDED.option_d,
                        correct_answer_index = EXCLUDED.correct_answer_index,
                        explanation = EXCLUDED.explanation,
                        difficulty = EXCLUDED.difficulty,
                        marks = EXCLUDED.marks,
                        negative_marks = EXCLUDED.negative_marks
                """, [
                    question_id, exam_id, subject_id, question_text,
                    question["optionA"], question["optionB"],
                    question["optionC"], question["optionD"],
                    ord(correct_option) - ord("A"),
                    question["explanation"], question["difficulty"],
                    float(question["marks"]), float(question["negativeMarks"]),
                ])
    return len(questions)


def create_platform_admin_from_environment():
    email = os.getenv("PLATFORM_ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("PLATFORM_ADMIN_PASSWORD", "")
    name = os.getenv("PLATFORM_ADMIN_NAME", "").strip() or "Platform Administrator"
    if not email and not password:
        return False
    if not email or len(password) < 12:
        raise ValueError(
            "Set both PLATFORM_ADMIN_EMAIL and PLATFORM_ADMIN_PASSWORD; "
            "the password must be at least 12 characters."
        )

    password_hash = make_password(password)
    with connection.cursor() as cursor:
        cursor.execute("SELECT id FROM users WHERE email = %s LIMIT 1", [email])
        existing = cursor.fetchone()
        if existing:
            cursor.execute("""
                UPDATE users
                SET name = %s, password_hash = %s, role = 'admin'
                WHERE id = %s
            """, [name, password_hash, existing[0]])
        else:
            cursor.execute("""
                INSERT INTO users (id, name, email, password_hash, role)
                VALUES (%s, %s, %s, %s, 'admin')
            """, [f"admin-{uuid.uuid4()}", name, email, password_hash])
    return True
