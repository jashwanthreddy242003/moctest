from collections import defaultdict


def calculate_attempt_result(questions, submitted_responses):
    question_by_id = {str(question["id"]): question for question in questions}
    subject_totals = defaultdict(
        lambda: {
            "subjectName": "General",
            "totalQuestions": 0,
            "attempted": 0,
            "correct": 0,
            "incorrect": 0,
            "skipped": 0,
            "score": 0.0,
            "maxScore": 0.0,
        }
    )
    responses = []
    correct_count = 0
    incorrect_count = 0
    skipped_count = 0
    attempted_count = 0
    total_score = 0.0
    max_score = 0.0
    marked_review_count = 0

    for submitted in submitted_responses:
        question = question_by_id[str(submitted["questionId"])]
        selected = submitted["selectedOption"]
        correct_index = int(question["correct_answer_index"])
        marks = float(question["marks"] or 0)
        negative_marks = float(question["negative_marks"] or 0)
        is_correct = selected is not None and selected == correct_index
        is_attempted = selected is not None
        marks_awarded = marks if is_correct else (-negative_marks if is_attempted else 0)
        subject_id = str(question.get("subject_id") or "")
        subject_name = str(question.get("subject_name") or "General")
        subject = subject_totals[subject_id]
        subject["subjectName"] = subject_name
        subject["totalQuestions"] += 1
        subject["maxScore"] += marks
        subject["score"] += marks_awarded

        if is_attempted:
            attempted_count += 1
            subject["attempted"] += 1
            if is_correct:
                correct_count += 1
                subject["correct"] += 1
            else:
                incorrect_count += 1
                subject["incorrect"] += 1
        else:
            skipped_count += 1
            subject["skipped"] += 1

        total_score += marks_awarded
        max_score += marks
        marked_review_count += int(bool(submitted.get("isMarkedForReview")))
        responses.append({
            "questionId": str(question["id"]),
            "questionText": question["question_text"],
            "options": [
                question["option_a"], question["option_b"],
                question["option_c"], question["option_d"],
            ],
            "selectedOption": selected,
            "correctAnswerIndex": correct_index,
            "isCorrect": is_correct,
            "isMarkedForReview": bool(submitted.get("isMarkedForReview")),
            "explanation": question.get("explanation") or "",
            "subjectId": subject_id,
            "subjectName": subject_name,
            "difficulty": question.get("difficulty") or "Medium",
            "marksAwarded": round(marks_awarded, 2),
            "timeSpentSeconds": int(submitted.get("timeSpentSeconds") or 0),
        })

    final_score = round(max(0.0, total_score), 2)
    percentage = round(final_score * 100 / max_score, 1) if max_score else 0
    accuracy = round(correct_count * 100 / attempted_count, 1) if attempted_count else 0
    for subject in subject_totals.values():
        subject["score"] = round(subject["score"], 2)
        subject["maxScore"] = round(subject["maxScore"], 2)
        subject["accuracy"] = (
            round(subject["correct"] * 100 / subject["attempted"], 1)
            if subject["attempted"] else 0
        )

    return {
        "totalQuestions": len(responses),
        "attemptedCount": attempted_count,
        "correctCount": correct_count,
        "incorrectCount": incorrect_count,
        "skippedCount": skipped_count,
        "markedReviewCount": marked_review_count,
        "score": final_score,
        "maxScore": round(max_score, 2),
        "percentage": percentage,
        "accuracyPercentage": accuracy,
        "responses": responses,
        "subjectBreakdowns": [
            {"subjectId": subject_id, **values}
            for subject_id, values in subject_totals.items()
        ],
    }
