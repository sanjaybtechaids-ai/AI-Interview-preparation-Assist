"""SQLite persistence layer for AI Interview Preparation Assistant."""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator


class Database:
    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_schema()

    @contextmanager
    def connect(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
            conn.commit()
        finally:
            conn.close()

    def _init_schema(self) -> None:
        with self.connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS bookmarks (
                    question_id TEXT PRIMARY KEY,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS interviews (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    job_role TEXT NOT NULL,
                    difficulty TEXT NOT NULL,
                    category TEXT NOT NULL,
                    num_questions INTEGER NOT NULL,
                    question_ids_json TEXT NOT NULL,
                    status TEXT NOT NULL,
                    overall_score REAL,
                    technical_accuracy REAL,
                    relevance_score REAL,
                    readiness_tier TEXT,
                    readiness_confidence REAL,
                    created_at TEXT NOT NULL,
                    completed_at TEXT
                );

                CREATE TABLE IF NOT EXISTS interview_answers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    interview_id TEXT NOT NULL,
                    question_id TEXT NOT NULL,
                    question_order INTEGER NOT NULL,
                    answer_text TEXT NOT NULL,
                    quality_score REAL NOT NULL,
                    relevance_score REAL NOT NULL,
                    technical_correctness REAL NOT NULL,
                    concept_coverage REAL NOT NULL,
                    word_count INTEGER NOT NULL,
                    matched_concepts_json TEXT NOT NULL,
                    missing_concepts_json TEXT NOT NULL,
                    strengths_json TEXT NOT NULL,
                    improvement_suggestions_json TEXT NOT NULL,
                    recommended_answer TEXT NOT NULL,
                    model_details_json TEXT NOT NULL,
                    submitted_at TEXT NOT NULL,
                    UNIQUE(interview_id, question_id),
                    FOREIGN KEY (interview_id) REFERENCES interviews(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS user_profile (
                    id INTEGER PRIMARY KEY CHECK (id = 1),
                    full_name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    target_role TEXT NOT NULL,
                    experience_level TEXT NOT NULL,
                    training_program TEXT NOT NULL,
                    bio TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS user_settings (
                    id INTEGER PRIMARY KEY CHECK (id = 1),
                    default_difficulty TEXT NOT NULL,
                    default_question_count INTEGER NOT NULL,
                    show_recommended_answers INTEGER NOT NULL,
                    email_notifications INTEGER NOT NULL,
                    compact_mode INTEGER NOT NULL,
                    updated_at TEXT NOT NULL
                );
                """
            )

            now = datetime.now(timezone.utc).isoformat()
            profile = conn.execute("SELECT id FROM user_profile WHERE id = 1").fetchone()
            if not profile:
                conn.execute(
                    """
                    INSERT INTO user_profile (
                        id, full_name, email, target_role, experience_level, training_program, bio, updated_at
                    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        "Candidate User",
                        "candidate@etherinfotech.example",
                        "Data Scientist",
                        "Entry-Level / Trainee",
                        "Industrial Training — Ether Infotech (Data Science & ML)",
                        "Preparing for technical and machine learning interviews through structured practice and analytics.",
                        now,
                    ),
                )

            settings = conn.execute("SELECT id FROM user_settings WHERE id = 1").fetchone()
            if not settings:
                conn.execute(
                    """
                    INSERT INTO user_settings (
                        id, default_difficulty, default_question_count, show_recommended_answers,
                        email_notifications, compact_mode, updated_at
                    ) VALUES (1, 'Intermediate', 5, 1, 1, 0, ?)
                    """,
                    (now,),
                )

    def get_bookmarked_ids(self) -> set[str]:
        with self.connect() as conn:
            rows = conn.execute("SELECT question_id FROM bookmarks").fetchall()
            return {row["question_id"] for row in rows}

    def toggle_bookmark(self, question_id: str) -> bool:
        with self.connect() as conn:
            existing = conn.execute(
                "SELECT question_id FROM bookmarks WHERE question_id = ?", (question_id,)
            ).fetchone()
            if existing:
                conn.execute("DELETE FROM bookmarks WHERE question_id = ?", (question_id,))
                return False
            conn.execute(
                "INSERT INTO bookmarks (question_id, created_at) VALUES (?, ?)",
                (question_id, datetime.now(timezone.utc).isoformat()),
            )
            return True

    def create_interview(
        self,
        interview_id: str,
        title: str,
        job_role: str,
        difficulty: str,
        category: str,
        question_ids: list[str],
    ) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO interviews (
                    id, title, job_role, difficulty, category, num_questions,
                    question_ids_json, status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 'In Progress', ?)
                """,
                (
                    interview_id,
                    title,
                    job_role,
                    difficulty,
                    category,
                    len(question_ids),
                    json.dumps(question_ids),
                    now,
                ),
            )
        return self.get_interview(interview_id)  # type: ignore[return-value]

    def get_interview(self, interview_id: str) -> dict[str, Any] | None:
        with self.connect() as conn:
            row = conn.execute(
                "SELECT * FROM interviews WHERE id = ?", (interview_id,)
            ).fetchone()
            if not row:
                return None
            item = dict(row)
            item["question_ids"] = json.loads(item.pop("question_ids_json"))
            return item

    def upsert_answer(
        self,
        interview_id: str,
        question_id: str,
        question_order: int,
        answer_text: str,
        evaluation: dict[str, Any],
    ) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO interview_answers (
                    interview_id, question_id, question_order, answer_text,
                    quality_score, relevance_score, technical_correctness,
                    concept_coverage, word_count,
                    matched_concepts_json, missing_concepts_json,
                    strengths_json, improvement_suggestions_json,
                    recommended_answer, model_details_json, submitted_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(interview_id, question_id) DO UPDATE SET
                    answer_text = excluded.answer_text,
                    quality_score = excluded.quality_score,
                    relevance_score = excluded.relevance_score,
                    technical_correctness = excluded.technical_correctness,
                    concept_coverage = excluded.concept_coverage,
                    word_count = excluded.word_count,
                    matched_concepts_json = excluded.matched_concepts_json,
                    missing_concepts_json = excluded.missing_concepts_json,
                    strengths_json = excluded.strengths_json,
                    improvement_suggestions_json = excluded.improvement_suggestions_json,
                    recommended_answer = excluded.recommended_answer,
                    model_details_json = excluded.model_details_json,
                    submitted_at = excluded.submitted_at
                """,
                (
                    interview_id,
                    question_id,
                    question_order,
                    answer_text,
                    evaluation["quality_score"],
                    evaluation["relevance_score"],
                    evaluation["technical_correctness"],
                    evaluation["concept_coverage"],
                    evaluation["word_count"],
                    json.dumps(evaluation["matched_concepts"]),
                    json.dumps(evaluation["missing_concepts"]),
                    json.dumps(evaluation["strengths"]),
                    json.dumps(evaluation["improvement_suggestions"]),
                    evaluation["recommended_answer"],
                    json.dumps(evaluation["model_details"]),
                    now,
                ),
            )
            # Refresh running averages on interview record
            agg = conn.execute(
                """
                SELECT
                    AVG(quality_score) AS avg_q,
                    AVG(technical_correctness) AS avg_t,
                    AVG(relevance_score) AS avg_r
                FROM interview_answers WHERE interview_id = ?
                """,
                (interview_id,),
            ).fetchone()
            if agg and agg["avg_q"] is not None:
                conn.execute(
                    """
                    UPDATE interviews
                    SET overall_score = ?, technical_accuracy = ?, relevance_score = ?
                    WHERE id = ?
                    """,
                    (
                        round(float(agg["avg_q"]), 1),
                        round(float(agg["avg_t"]), 1),
                        round(float(agg["avg_r"]), 1),
                        interview_id,
                    ),
                )
        return {**evaluation, "question_id": question_id, "submitted_at": now}

    def complete_interview(
        self,
        interview_id: str,
        overall_score: float,
        technical_accuracy: float,
        relevance_score: float,
        readiness_tier: str,
        readiness_confidence: float,
    ) -> dict[str, Any] | None:
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                UPDATE interviews
                SET status = 'Completed',
                    overall_score = ?,
                    technical_accuracy = ?,
                    relevance_score = ?,
                    readiness_tier = ?,
                    readiness_confidence = ?,
                    completed_at = ?
                WHERE id = ?
                """,
                (
                    overall_score,
                    technical_accuracy,
                    relevance_score,
                    readiness_tier,
                    readiness_confidence,
                    now,
                    interview_id,
                ),
            )
        return self.get_interview(interview_id)

    def get_interview_answers(self, interview_id: str) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute(
                """
                SELECT * FROM interview_answers
                WHERE interview_id = ?
                ORDER BY question_order ASC
                """,
                (interview_id,),
            ).fetchall()
            results: list[dict[str, Any]] = []
            for row in rows:
                d = dict(row)
                d["matched_concepts"] = json.loads(d.pop("matched_concepts_json"))
                d["missing_concepts"] = json.loads(d.pop("missing_concepts_json"))
                d["strengths"] = json.loads(d.pop("strengths_json"))
                d["improvement_suggestions"] = json.loads(d.pop("improvement_suggestions_json"))
                d["model_details"] = json.loads(d.pop("model_details_json"))
                results.append(d)
            return results

    def list_interviews(self) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute(
                "SELECT * FROM interviews ORDER BY created_at DESC"
            ).fetchall()
            items: list[dict[str, Any]] = []
            for row in rows:
                d = dict(row)
                d["question_ids"] = json.loads(d.pop("question_ids_json"))
                ans_count = conn.execute(
                    "SELECT COUNT(*) AS cnt FROM interview_answers WHERE interview_id = ?",
                    (d["id"],),
                ).fetchone()
                d["answered_count"] = int(ans_count["cnt"]) if ans_count else 0
                items.append(d)
            return items

    def list_all_answers(self) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute(
                "SELECT * FROM interview_answers ORDER BY submitted_at ASC"
            ).fetchall()
            results: list[dict[str, Any]] = []
            for row in rows:
                d = dict(row)
                d["matched_concepts"] = json.loads(d.pop("matched_concepts_json"))
                d["missing_concepts"] = json.loads(d.pop("missing_concepts_json"))
                d["strengths"] = json.loads(d.pop("strengths_json"))
                d["improvement_suggestions"] = json.loads(d.pop("improvement_suggestions_json"))
                d["model_details"] = json.loads(d.pop("model_details_json"))
                results.append(d)
            return results

    def delete_interview(self, interview_id: str) -> bool:
        with self.connect() as conn:
            cur = conn.execute("DELETE FROM interviews WHERE id = ?", (interview_id,))
            conn.execute("DELETE FROM interview_answers WHERE interview_id = ?", (interview_id,))
            return cur.rowcount > 0

    def clear_history(self) -> None:
        with self.connect() as conn:
            conn.execute("DELETE FROM interview_answers")
            conn.execute("DELETE FROM interviews")

    def get_profile(self) -> dict[str, Any]:
        with self.connect() as conn:
            row = conn.execute("SELECT * FROM user_profile WHERE id = 1").fetchone()
            return dict(row)

    def update_profile(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                UPDATE user_profile
                SET full_name = ?, email = ?, target_role = ?,
                    experience_level = ?, training_program = ?, bio = ?, updated_at = ?
                WHERE id = 1
                """,
                (
                    payload["full_name"],
                    payload["email"],
                    payload["target_role"],
                    payload["experience_level"],
                    payload["training_program"],
                    payload["bio"],
                    now,
                ),
            )
        return self.get_profile()

    def get_settings(self) -> dict[str, Any]:
        with self.connect() as conn:
            row = conn.execute("SELECT * FROM user_settings WHERE id = 1").fetchone()
            d = dict(row)
            d["show_recommended_answers"] = bool(d["show_recommended_answers"])
            d["email_notifications"] = bool(d["email_notifications"])
            d["compact_mode"] = bool(d["compact_mode"])
            return d

    def update_settings(self, payload: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                UPDATE user_settings
                SET default_difficulty = ?, default_question_count = ?,
                    show_recommended_answers = ?, email_notifications = ?,
                    compact_mode = ?, updated_at = ?
                WHERE id = 1
                """,
                (
                    payload["default_difficulty"],
                    payload["default_question_count"],
                    int(payload["show_recommended_answers"]),
                    int(payload["email_notifications"]),
                    int(payload["compact_mode"]),
                    now,
                ),
            )
        return self.get_settings()
