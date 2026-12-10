"""FastAPI backend for AI Interview Preparation Assistant."""

from __future__ import annotations

import os
import random
import sys
import tempfile
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from data.questions_seed import QUESTIONS_SEED
from database import Database
from ml.evaluator import AnswerEvaluator
from ml.performance_model import PerformanceMLPipeline

load_dotenv()

DATA_DIR = BASE_DIR / "data"
IS_VERCEL = bool(os.getenv("VERCEL"))
WRITABLE_DIR = Path(tempfile.gettempdir()) if IS_VERCEL else DATA_DIR
DB_PATH = WRITABLE_DIR / "interview_assistant.db"
TRAINING_CSV_PATH = DATA_DIR / "interview_training_dataset.csv"

app = FastAPI(
    title="AI Interview Preparation Assistant API",
    description=(
        "FastAPI + Scikit-learn + Pandas backend for technical interview simulation, "
        "TF-IDF cosine-similarity answer evaluation, and Random Forest readiness classification."
    ),
    version="1.0.0",
)

api_router = APIRouter()

allowed_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db = Database(DB_PATH)
evaluator = AnswerEvaluator(QUESTIONS_SEED)
evaluator.last_trained_at = datetime.now(timezone.utc).isoformat()
ml_pipeline = PerformanceMLPipeline(TRAINING_CSV_PATH)

QUESTIONS_BY_ID: dict[str, dict[str, Any]] = {q["id"]: q for q in QUESTIONS_SEED}

DIFFICULTY_MAP = {"Beginner": 1, "Intermediate": 2, "Advanced": 3}


# ---------------------------------------------------------------------------
# Pydantic Schemas
# ---------------------------------------------------------------------------


class StartInterviewRequest(BaseModel):
    job_role: str = Field(..., min_length=2)
    difficulty: str = Field(..., pattern="^(Beginner|Intermediate|Advanced)$")
    category: str = Field(..., min_length=2)
    num_questions: int = Field(default=5, ge=1, le=15)
    question_id: str | None = None


class SubmitAnswerRequest(BaseModel):
    interview_id: str
    question_id: str
    answer_text: str = Field(..., min_length=1)


class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=4, max_length=120)
    target_role: str = Field(..., min_length=2, max_length=80)
    experience_level: str = Field(..., min_length=2, max_length=80)
    training_program: str = Field(..., min_length=2, max_length=160)
    bio: str = Field(..., max_length=500)


class SettingsUpdateRequest(BaseModel):
    default_difficulty: str = Field(..., pattern="^(Beginner|Intermediate|Advanced)$")
    default_question_count: int = Field(..., ge=1, le=15)
    show_recommended_answers: bool
    email_notifications: bool
    compact_mode: bool


# ---------------------------------------------------------------------------
# Helper Functions
# ---------------------------------------------------------------------------


def _enrich_question(q: dict[str, Any], bookmarked_ids: set[str]) -> dict[str, Any]:
    return {
        "id": q["id"],
        "title": q["title"],
        "question": q["question"],
        "role": q["role"],
        "roles": q["roles"],
        "category": q["category"],
        "language": q["language"],
        "difficulty": q["difficulty"],
        "tags": q["tags"],
        "key_concepts": q["key_concepts"],
        "reference_answer": q["reference_answer"],
        "bookmarked": q["id"] in bookmarked_ids,
    }


def _select_questions(
    job_role: str,
    difficulty: str,
    category: str,
    num_questions: int,
    specific_question_id: str | None = None,
) -> list[dict[str, Any]]:
    if specific_question_id:
        q = QUESTIONS_BY_ID.get(specific_question_id)
        if not q:
            raise HTTPException(status_code=404, detail="Selected question not found.")
        return [q]

    def matches_category(q: dict[str, Any]) -> bool:
        if category == "Technical":
            return True
        if category == "Programming":
            return q["category"] in {"Programming", "DSA", "OOP", "Web Development"}
        return q["category"].lower() == category.lower()

    tier1 = [
        q
        for q in QUESTIONS_SEED
        if job_role in q["roles"]
        and matches_category(q)
        and q["difficulty"] == difficulty
    ]
    tier2 = [
        q
        for q in QUESTIONS_SEED
        if q not in tier1 and job_role in q["roles"] and matches_category(q)
    ]
    tier3 = [
        q
        for q in QUESTIONS_SEED
        if q not in tier1 and q not in tier2 and (matches_category(q) or job_role in q["roles"])
    ]
    tier4 = [q for q in QUESTIONS_SEED if q not in tier1 and q not in tier2 and q not in tier3]

    pool: list[dict[str, Any]] = []
    for group in (tier1, tier2, tier3, tier4):
        shuffled = list(group)
        random.shuffle(shuffled)
        pool.extend(shuffled)

    return pool[:num_questions]


def _compute_topic_recommendations(answers: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if not answers:
        return []

    rows = []
    for ans in answers:
        q = QUESTIONS_BY_ID.get(ans["question_id"])
        if not q:
            continue
        rows.append(
            {
                "category": q["category"],
                "quality_score": ans["quality_score"],
                "technical_correctness": ans["technical_correctness"],
                "concept_coverage": ans["concept_coverage"],
                "missing_concepts": ans["missing_concepts"],
            }
        )
    if not rows:
        return []

    df = pd.DataFrame(rows)
    grouped = (
        df.groupby("category")
        .agg(
            avg_score=("quality_score", "mean"),
            avg_technical=("technical_correctness", "mean"),
            avg_coverage=("concept_coverage", "mean"),
            attempts=("quality_score", "count"),
        )
        .reset_index()
        .sort_values("avg_score", ascending=True)
    )

    recommendations: list[dict[str, Any]] = []
    for _, row in grouped.iterrows():
        cat = str(row["category"])
        score = round(float(row["avg_score"]), 1)
        priority = "High" if score < 60 else ("Medium" if score < 78 else "Low")
        action = (
            f"Prioritize {cat} fundamentals and practice articulating missing concepts."
            if score < 60
            else (
                f"Solid baseline in {cat}; focus on edge cases and production trade-offs."
                if score < 78
                else f"Strong mastery in {cat}; challenge yourself with Advanced questions."
            )
        )
        recommendations.append(
            {
                "category": cat,
                "average_score": score,
                "technical_accuracy": round(float(row["avg_technical"]), 1),
                "concept_coverage": round(float(row["avg_coverage"]), 1),
                "attempts": int(row["attempts"]),
                "priority": priority,
                "recommendation": action,
            }
        )
    return recommendations


# ---------------------------------------------------------------------------
# Health & Questions Endpoints
# ---------------------------------------------------------------------------


@api_router.get("/health")
def health_check() -> dict[str, Any]:
    return {
        "status": "healthy",
        "service": "AI Interview Preparation Assistant",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "ml_models_loaded": True,
        "question_count": len(QUESTIONS_SEED),
        "tfidf_vocabulary_size": evaluator.vocabulary_size,
        "classifier_test_accuracy": ml_pipeline.metrics["accuracy"],
    }


@api_router.get("/questions")
def get_questions(
    search: str | None = Query(default=None),
    language: str | None = Query(default=None),
    category: str | None = Query(default=None),
    difficulty: str | None = Query(default=None),
    role: str | None = Query(default=None),
    bookmarked_only: bool = Query(default=False),
) -> dict[str, Any]:
    bookmarked_ids = db.get_bookmarked_ids()
    filtered = []

    for q in QUESTIONS_SEED:
        if language and language != "All" and q["language"].lower() != language.lower():
            continue
        if category and category != "All" and q["category"].lower() != category.lower():
            continue
        if difficulty and difficulty != "All" and q["difficulty"].lower() != difficulty.lower():
            continue
        if role and role != "All" and role not in q["roles"]:
            continue
        if bookmarked_only and q["id"] not in bookmarked_ids:
            continue
        if search:
            term = search.strip().lower()
            haystack = (
                f"{q['title']} {q['question']} {q['category']} {q['language']} {' '.join(q['tags'])}"
            ).lower()
            if term not in haystack:
                continue
        filtered.append(_enrich_question(q, bookmarked_ids))

    languages = sorted({q["language"] for q in QUESTIONS_SEED})
    categories = sorted({q["category"] for q in QUESTIONS_SEED})
    difficulties = ["Beginner", "Intermediate", "Advanced"]

    return {
        "questions": filtered,
        "total": len(filtered),
        "filters": {
            "languages": languages,
            "categories": categories,
            "difficulties": difficulties,
        },
    }


@api_router.post("/questions/{question_id}/bookmark")
def toggle_question_bookmark(question_id: str) -> dict[str, Any]:
    if question_id not in QUESTIONS_BY_ID:
        raise HTTPException(status_code=404, detail="Question not found.")
    bookmarked = db.toggle_bookmark(question_id)
    return {"question_id": question_id, "bookmarked": bookmarked}


# ---------------------------------------------------------------------------
# Interview Workflow Endpoints
# ---------------------------------------------------------------------------


@api_router.post("/interview/start")
def start_interview(payload: StartInterviewRequest) -> dict[str, Any]:
    selected = _select_questions(
        job_role=payload.job_role,
        difficulty=payload.difficulty,
        category=payload.category,
        num_questions=payload.num_questions,
        specific_question_id=payload.question_id,
    )
    if not selected:
        raise HTTPException(status_code=400, detail="No matching questions available.")

    interview_id = f"int-{uuid.uuid4().hex[:10]}"
    title = (
        f"{selected[0]['title']} (Single Practice)"
        if payload.question_id
        else f"{payload.job_role} — {payload.category} ({payload.difficulty})"
    )

    session = db.create_interview(
        interview_id=interview_id,
        title=title,
        job_role=payload.job_role,
        difficulty=payload.difficulty,
        category=payload.category,
        question_ids=[q["id"] for q in selected],
    )
    bookmarked_ids = db.get_bookmarked_ids()

    return {
        "interview": session,
        "questions": [_enrich_question(q, bookmarked_ids) for q in selected],
    }


@api_router.post("/interview/submit-answer")
def submit_answer(payload: SubmitAnswerRequest) -> dict[str, Any]:
    session = db.get_interview(payload.interview_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found.")
    if payload.question_id not in session["question_ids"]:
        raise HTTPException(status_code=400, detail="Question does not belong to this interview.")

    question = QUESTIONS_BY_ID.get(payload.question_id)
    if not question:
        raise HTTPException(status_code=404, detail="Question definition not found.")

    evaluation = evaluator.evaluate(question, payload.answer_text)
    question_order = session["question_ids"].index(payload.question_id)

    saved = db.upsert_answer(
        interview_id=payload.interview_id,
        question_id=payload.question_id,
        question_order=question_order,
        answer_text=payload.answer_text.strip(),
        evaluation=evaluation,
    )

    updated_session = db.get_interview(payload.interview_id)
    answered_count = len(db.get_interview_answers(payload.interview_id))

    return {
        "evaluation": saved,
        "session_progress": {
            "interview_id": payload.interview_id,
            "answered_count": answered_count,
            "total_questions": session["num_questions"],
            "running_average_score": updated_session["overall_score"] if updated_session else None,
        },
    }


@api_router.post("/interview/{interview_id}/complete")
def complete_interview(interview_id: str) -> dict[str, Any]:
    session = db.get_interview(interview_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found.")

    answers = db.get_interview_answers(interview_id)
    if not answers:
        raise HTTPException(
            status_code=400,
            detail="Submit at least one answer before completing the interview.",
        )

    avg_quality = round(float(np.mean([a["quality_score"] for a in answers])), 1)
    avg_technical = round(float(np.mean([a["technical_correctness"] for a in answers])), 1)
    avg_relevance = round(float(np.mean([a["relevance_score"] for a in answers])), 1)
    avg_coverage = float(np.mean([a["concept_coverage"] for a in answers])) / 100.0
    avg_words = float(np.mean([a["word_count"] for a in answers]))
    diff_level = float(DIFFICULTY_MAP.get(session["difficulty"], 2))
    completion_rate = len(answers) / max(session["num_questions"], 1)

    prediction = ml_pipeline.predict_readiness(
        avg_quality_score=avg_quality,
        avg_relevance_score=avg_relevance,
        avg_technical_correctness=avg_technical,
        concept_coverage_ratio=avg_coverage,
        avg_word_count=avg_words,
        difficulty_level=diff_level,
        completion_rate=completion_rate,
    )

    completed = db.complete_interview(
        interview_id=interview_id,
        overall_score=avg_quality,
        technical_accuracy=avg_technical,
        relevance_score=avg_relevance,
        readiness_tier=prediction["predicted_tier"],
        readiness_confidence=prediction["confidence"],
    )

    return {
        "interview": completed,
        "readiness_prediction": prediction,
    }


@api_router.get("/interview/history")
def get_interview_history(
    search: str | None = Query(default=None),
    role: str | None = Query(default=None),
    difficulty: str | None = Query(default=None),
    status: str | None = Query(default=None),
    sort_by: str = Query(default="date_desc"),
) -> dict[str, Any]:
    sessions = db.list_interviews()

    filtered = []
    for s in sessions:
        if role and role != "All" and s["job_role"] != role:
            continue
        if difficulty and difficulty != "All" and s["difficulty"] != difficulty:
            continue
        if status and status != "All" and s["status"] != status:
            continue
        if search:
            term = search.strip().lower()
            haystack = f"{s['title']} {s['job_role']} {s['category']} {s['difficulty']}".lower()
            if term not in haystack:
                continue
        filtered.append(s)

    if sort_by == "date_asc":
        filtered.sort(key=lambda x: x["created_at"])
    elif sort_by == "score_desc":
        filtered.sort(key=lambda x: x["overall_score"] if x["overall_score"] is not None else -1, reverse=True)
    elif sort_by == "score_asc":
        filtered.sort(key=lambda x: x["overall_score"] if x["overall_score"] is not None else 999)
    else:
        filtered.sort(key=lambda x: x["created_at"], reverse=True)

    return {"interviews": filtered, "total": len(filtered)}


@api_router.get("/interview/{interview_id}/results")
def get_interview_results(interview_id: str) -> dict[str, Any]:
    session = db.get_interview(interview_id)
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found.")

    answers = db.get_interview_answers(interview_id)
    answer_by_qid = {a["question_id"]: a for a in answers}

    question_results = []
    for idx, qid in enumerate(session["question_ids"]):
        q = QUESTIONS_BY_ID.get(qid)
        if not q:
            continue
        ans = answer_by_qid.get(qid)
        question_results.append(
            {
                "order": idx + 1,
                "question_id": qid,
                "title": q["title"],
                "question": q["question"],
                "category": q["category"],
                "difficulty": q["difficulty"],
                "tags": q["tags"],
                "reference_answer": q["reference_answer"],
                "answer_text": ans["answer_text"] if ans else None,
                "evaluation": ans,
            }
        )

    return {
        "interview": session,
        "results": question_results,
    }


@api_router.delete("/interview/{interview_id}")
def delete_interview(interview_id: str) -> dict[str, Any]:
    deleted = db.delete_interview(interview_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Interview session not found.")
    return {"deleted": True, "interview_id": interview_id}


@api_router.delete("/history")
def clear_all_history() -> dict[str, Any]:
    db.clear_history()
    return {"cleared": True}


# ---------------------------------------------------------------------------
# Analytics & ML Insights Endpoints
# ---------------------------------------------------------------------------


@api_router.get("/analytics/dashboard")
def get_dashboard_analytics() -> dict[str, Any]:
    sessions = db.list_interviews()
    completed = [s for s in sessions if s["status"] == "Completed" and s["overall_score"] is not None]
    completed_asc = sorted(completed, key=lambda x: x["created_at"])
    all_answers = db.list_all_answers()

    total_completed = len(completed)
    avg_score = (
        round(float(np.mean([s["overall_score"] for s in completed])), 1)
        if completed
        else None
    )
    avg_tech = (
        round(float(np.mean([s["technical_accuracy"] for s in completed if s["technical_accuracy"] is not None])), 1)
        if completed
        else None
    )
    avg_relevance = (
        round(float(np.mean([s["relevance_score"] for s in completed if s["relevance_score"] is not None])), 1)
        if completed
        else None
    )

    improvement_pct: float | None = None
    if len(completed_asc) >= 2:
        first_score = float(completed_asc[0]["overall_score"])
        last_score = float(completed_asc[-1]["overall_score"])
        if first_score > 0:
            improvement_pct = round(((last_score - first_score) / first_score) * 100.0, 1)
        else:
            improvement_pct = round(last_score, 1)

    performance_over_time = [
        {
            "label": f"Session {idx + 1}",
            "date": (s["completed_at"] or s["created_at"])[:10],
            "score": s["overall_score"],
            "technical_accuracy": s["technical_accuracy"],
            "relevance": s["relevance_score"],
            "category": s["category"],
        }
        for idx, s in enumerate(completed_asc)
    ]

    topic_performance: list[dict[str, Any]] = []
    radar_skills: list[dict[str, Any]] = []

    if all_answers:
        rows = []
        for ans in all_answers:
            q = QUESTIONS_BY_ID.get(ans["question_id"])
            if not q:
                continue
            rows.append(
                {
                    "category": q["category"],
                    "score": ans["quality_score"],
                    "technical": ans["technical_correctness"],
                    "relevance": ans["relevance_score"],
                    "coverage": ans["concept_coverage"],
                }
            )
        if rows:
            df = pd.DataFrame(rows)
            grouped = df.groupby("category").mean(numeric_only=True).reset_index()
            counts = df.groupby("category").size().to_dict()
            for _, r in grouped.iterrows():
                cat = str(r["category"])
                topic_performance.append(
                    {
                        "topic": cat,
                        "score": round(float(r["score"]), 1),
                        "technical": round(float(r["technical"]), 1),
                        "attempts": int(counts.get(cat, 0)),
                    }
                )
                radar_skills.append(
                    {
                        "skill": cat,
                        "score": round(float(r["score"]), 1),
                        "benchmark": 75,
                    }
                )

    recent_activity = [
        {
            "id": s["id"],
            "title": s["title"],
            "date": s["completed_at"] or s["created_at"],
            "category": s["category"],
            "job_role": s["job_role"],
            "score": s["overall_score"],
            "status": s["status"],
        }
        for s in sessions[:6]
    ]

    return {
        "metrics": {
            "total_interviews_completed": total_completed,
            "total_questions_answered": len(all_answers),
            "average_score": avg_score,
            "technical_accuracy": avg_tech,
            "communication_relevance": avg_relevance,
            "improvement_percentage": improvement_pct,
        },
        "performance_over_time": performance_over_time,
        "topic_performance": topic_performance,
        "radar_skills": radar_skills,
        "recent_activity": recent_activity,
    }


@api_router.get("/analytics/performance")
def get_detailed_performance() -> dict[str, Any]:
    dashboard = get_dashboard_analytics()
    sessions = [s for s in db.list_interviews() if s["status"] == "Completed"]
    sessions_asc = sorted(sessions, key=lambda x: x["created_at"])
    all_answers = db.list_all_answers()

    recommendations = _compute_topic_recommendations(all_answers)

    # Score distribution buckets for Donut chart
    score_distribution: list[dict[str, Any]] = []
    if all_answers:
        scores = [a["quality_score"] for a in all_answers]
        buckets = [
            ("Strong (80–100)", sum(1 for sc in scores if sc >= 80)),
            ("Proficient (60–79)", sum(1 for sc in scores if 60 <= sc < 80)),
            ("Developing (40–59)", sum(1 for sc in scores if 40 <= sc < 60)),
            ("Needs Work (<40)", sum(1 for sc in scores if sc < 40)),
        ]
        score_distribution = [
            {"name": label, "value": count} for label, count in buckets if count > 0
        ]

    # Previous interview comparisons
    comparisons = []
    for idx, s in enumerate(sessions_asc):
        prev_score = sessions_asc[idx - 1]["overall_score"] if idx > 0 else None
        delta = (
            round(float(s["overall_score"] - prev_score), 1)
            if prev_score is not None and s["overall_score"] is not None
            else None
        )
        comparisons.append(
            {
                "id": s["id"],
                "title": s["title"],
                "date": (s["completed_at"] or s["created_at"])[:10],
                "category": s["category"],
                "difficulty": s["difficulty"],
                "score": s["overall_score"],
                "technical_accuracy": s["technical_accuracy"],
                "relevance_score": s["relevance_score"],
                "delta_from_previous": delta,
                "readiness_tier": s["readiness_tier"],
            }
        )

    strengths = [r for r in recommendations if r["average_score"] >= 70]
    weaknesses = [r for r in recommendations if r["average_score"] < 70]

    avg_concept_coverage = (
        round(float(np.mean([a["concept_coverage"] for a in all_answers])), 1)
        if all_answers
        else None
    )

    return {
        "overview": {
            **dashboard["metrics"],
            "concept_coverage_accuracy": avg_concept_coverage,
        },
        "historical_trends": dashboard["performance_over_time"],
        "topic_performance": dashboard["topic_performance"],
        "radar_skills": dashboard["radar_skills"],
        "score_distribution": score_distribution,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "recommendations": recommendations,
        "interview_comparisons": list(reversed(comparisons)),
    }


@api_router.get("/analytics/model")
def get_model_insights() -> dict[str, Any]:
    sessions = [
        s for s in db.list_interviews() if s["status"] == "Completed" and s["overall_score"] is not None
    ]
    sessions_asc = sorted(sessions, key=lambda x: x["created_at"])
    all_answers = db.list_all_answers()

    # Live ML predictions based on user's actual completed sessions
    user_prediction: dict[str, Any] | None = None
    trajectory_prediction: dict[str, Any] | None = None

    if all_answers:
        avg_quality = round(float(np.mean([a["quality_score"] for a in all_answers])), 1)
        avg_relevance = round(float(np.mean([a["relevance_score"] for a in all_answers])), 1)
        avg_tech = round(float(np.mean([a["technical_correctness"] for a in all_answers])), 1)
        avg_cov = float(np.mean([a["concept_coverage"] for a in all_answers])) / 100.0
        avg_words = float(np.mean([a["word_count"] for a in all_answers]))

        diff_levels = [DIFFICULTY_MAP.get(s["difficulty"], 2) for s in sessions] or [2]
        avg_diff = float(np.mean(diff_levels))
        completion_rate = (
            float(np.mean([s["answered_count"] / max(s["num_questions"], 1) for s in sessions]))
            if sessions
            else 1.0
        )

        readiness = ml_pipeline.predict_readiness(
            avg_quality_score=avg_quality,
            avg_relevance_score=avg_relevance,
            avg_technical_correctness=avg_tech,
            concept_coverage_ratio=avg_cov,
            avg_word_count=avg_words,
            difficulty_level=avg_diff,
            completion_rate=completion_rate,
        )
        user_prediction = {
            **readiness,
            "input_features": {
                "avg_quality_score": avg_quality,
                "avg_relevance_score": avg_relevance,
                "avg_technical_correctness": avg_tech,
                "concept_coverage_ratio": round(avg_cov, 3),
                "avg_word_count": round(avg_words, 1),
                "avg_difficulty_level": round(avg_diff, 2),
                "completion_rate": round(completion_rate, 2),
            },
        }

    if len(sessions_asc) >= 2:
        scores = [float(s["overall_score"]) for s in sessions_asc]
        trajectory_prediction = ml_pipeline.predict_score_trajectory(scores)

    # Personalized question recommendations based on weakest topics or unattempted categories
    bookmarked_ids = db.get_bookmarked_ids()
    attempted_qids = {a["question_id"] for a in all_answers}
    topic_recs = _compute_topic_recommendations(all_answers)
    weak_categories = [r["category"] for r in topic_recs if r["average_score"] < 75]

    recommended_questions = []
    for q in QUESTIONS_SEED:
        if q["id"] in attempted_qids:
            continue
        if weak_categories and q["category"] in weak_categories:
            recommended_questions.append(_enrich_question(q, bookmarked_ids))
    if len(recommended_questions) < 4:
        for q in QUESTIONS_SEED:
            if q["id"] not in attempted_qids and all(
                rq["id"] != q["id"] for rq in recommended_questions
            ):
                recommended_questions.append(_enrich_question(q, bookmarked_ids))
            if len(recommended_questions) >= 4:
                break

    return {
        "models": [
            {
                "name": "Interview Readiness Classifier",
                "algorithm": "RandomForestClassifier (with StandardScaler Pipeline)",
                "library": "scikit-learn",
                "training_status": "Trained & Ready",
                "purpose": "Classifies candidate interview readiness into 4 tiers from multi-feature answer metrics.",
                "last_updated": ml_pipeline.last_updated,
            },
            {
                "name": "Semantic Answer Evaluator",
                "algorithm": "TfidfVectorizer (1-2 n-grams) + Cosine Similarity",
                "library": "scikit-learn",
                "training_status": "Fitted on Question Corpus",
                "purpose": "Measures semantic relevance and technical alignment between candidate answers and reference explanations.",
                "last_updated": evaluator.last_trained_at,
                "vocabulary_size": evaluator.vocabulary_size,
                "corpus_documents": len(QUESTIONS_SEED),
            },
            {
                "name": "Score Trajectory Estimator",
                "algorithm": "LinearRegression",
                "library": "scikit-learn",
                "training_status": "Active (Dynamic per-user fit on >= 2 sessions)",
                "purpose": "Estimates longitudinal score trend slope and next expected interview score.",
                "last_updated": ml_pipeline.last_updated,
            },
        ],
        "dataset_info": ml_pipeline.eda_summary,
        "evaluation_metrics": ml_pipeline.metrics,
        "user_prediction": user_prediction,
        "trajectory_prediction": trajectory_prediction,
        "topic_patterns": topic_recs,
        "recommended_questions": recommended_questions[:4],
        "pipeline_stages": [
            {
                "stage": "Data Preprocessing",
                "description": "Text normalization, stop-word filtering, missing-value verification, and StandardScaler feature scaling.",
            },
            {
                "stage": "Feature Engineering",
                "description": "TF-IDF n-gram vectorization, cosine similarity extraction, key-concept coverage ratio, and word-count depth.",
            },
            {
                "stage": "Exploratory Data Analysis",
                "description": f"Pandas inspection across {ml_pipeline.eda_summary['total_records']} records, class balance checks, and Pearson feature correlations.",
            },
            {
                "stage": "Model Training",
                "description": "Stratified 80/20 train-test split and 5-fold cross-validation of RandomForestClassifier (120 estimators).",
            },
            {
                "stage": "Model Evaluation",
                "description": f"Achieved {round(ml_pipeline.metrics['accuracy'] * 100, 1)}% test accuracy and {round(ml_pipeline.metrics['f1_weighted'] * 100, 1)}% weighted F1-score.",
            },
            {
                "stage": "Live Prediction",
                "description": "Real-time FastAPI inference returning answer feedback, readiness tier probabilities, and trajectory estimates.",
            },
        ],
    }


# ---------------------------------------------------------------------------
# Profile & Settings Endpoints
# ---------------------------------------------------------------------------


@api_router.get("/profile")
def get_profile() -> dict[str, Any]:
    return db.get_profile()


@api_router.put("/profile")
def update_profile(payload: ProfileUpdateRequest) -> dict[str, Any]:
    return db.update_profile(payload.model_dump())


@api_router.get("/settings")
def get_settings() -> dict[str, Any]:
    return db.get_settings()


@api_router.put("/settings")
def update_settings(payload: SettingsUpdateRequest) -> dict[str, Any]:
    return db.update_settings(payload.model_dump())


# Mount routes at both root (for direct local uvicorn) and /api (for Vercel Services routing)
app.include_router(api_router)
app.include_router(api_router, prefix="/api")
