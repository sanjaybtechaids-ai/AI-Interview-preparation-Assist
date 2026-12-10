"""Scikit-learn TF-IDF + concept-coverage interview answer evaluator."""

from __future__ import annotations

import re
from typing import Any

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def _normalize_text(text: str) -> str:
    return re.sub(r"[^a-z0-9\s+.#_-]", " ", text.lower()).strip()


def _tokenize_words(text: str) -> list[str]:
    return [tok for tok in re.split(r"\s+", _normalize_text(text)) if len(tok) > 1]


class AnswerEvaluator:
    """Evaluates free-text interview answers using Scikit-learn TF-IDF cosine similarity
    combined with structured key-concept extraction and answer completeness analysis.
    """

    def __init__(self, questions: list[dict[str, Any]]) -> None:
        self.questions = questions
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            stop_words="english",
            min_df=1,
            sublinear_tf=True,
        )
        corpus = [
            f"{q['title']} {q['question']} {q['reference_answer']} {' '.join(q['key_concepts'])}"
            for q in questions
        ]
        self.corpus_matrix = self.vectorizer.fit_transform(corpus)
        self.vocabulary_size = len(self.vectorizer.vocabulary_)
        self.last_trained_at: str = ""

    def evaluate(self, question: dict[str, Any], user_answer: str) -> dict[str, Any]:
        cleaned = user_answer.strip()
        words = _tokenize_words(cleaned)
        word_count = len(words)

        if word_count < 3:
            return {
                "quality_score": 8.0,
                "relevance_score": 5.0,
                "technical_correctness": 5.0,
                "concept_coverage": 0.0,
                "word_count": word_count,
                "matched_concepts": [],
                "missing_concepts": list(question["key_concepts"]),
                "strengths": [],
                "improvement_suggestions": [
                    "Your response is too brief for meaningful technical evaluation.",
                    "Aim for 3–6 clear sentences explaining core mechanisms, trade-offs, and a concrete example.",
                ],
                "recommended_answer": question["reference_answer"],
                "model_details": {
                    "vectorizer": "TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)",
                    "similarity_metric": "Cosine Similarity",
                    "tfidf_question_similarity": 0.0,
                    "tfidf_reference_similarity": 0.0,
                },
            }

        # 1. TF-IDF Vectorization & Cosine Similarity via Scikit-learn
        prompt_text = f"{question['title']} {question['question']} {' '.join(question['tags'])}"
        ref_text = f"{question['reference_answer']} {' '.join(question['key_concepts'])}"

        vectors = self.vectorizer.transform([cleaned, prompt_text, ref_text])
        user_vec = vectors[0:1]
        prompt_vec = vectors[1:2]
        ref_vec = vectors[2:3]

        sim_prompt = float(cosine_similarity(user_vec, prompt_vec)[0, 0])
        sim_ref = float(cosine_similarity(user_vec, ref_vec)[0, 0])

        # 2. Key-concept coverage via multi-token fuzzy/stem matching
        normalized_answer = _normalize_text(cleaned)
        answer_token_set = set(words)

        matched_concepts: list[str] = []
        missing_concepts: list[str] = []

        for concept in question["key_concepts"]:
            concept_norm = _normalize_text(concept)
            concept_tokens = [t for t in concept_norm.split() if len(t) > 2]
            if not concept_tokens:
                continue

            if concept_norm in normalized_answer:
                matched_concepts.append(concept)
            else:
                # Check token overlap (e.g., >= 60% of concept tokens present or prefix match)
                hits = 0
                for ct in concept_tokens:
                    if ct in answer_token_set or any(
                        at.startswith(ct[:4]) and len(ct) >= 4 for at in answer_token_set
                    ):
                        hits += 1
                if hits / len(concept_tokens) >= 0.6:
                    matched_concepts.append(concept)
                else:
                    missing_concepts.append(concept)

        total_concepts = max(len(question["key_concepts"]), 1)
        concept_ratio = len(matched_concepts) / total_concepts

        # 3. Calibrated scoring (bounded 0-100) using NumPy
        # TF-IDF cosine similarity in short-vs-medium technical answers typically ranges 0.08–0.65
        relevance_raw = np.clip((sim_prompt * 0.55 + sim_ref * 0.85) / 0.52, 0.0, 1.0) * 100.0
        technical_raw = np.clip((sim_ref / 0.45) * 0.45 + concept_ratio * 0.55, 0.0, 1.0) * 100.0

        # Depth factor rewards concise yet substantive answers (ideal ~35-120 words)
        depth_factor = float(np.clip(word_count / 38.0, 0.35, 1.0))
        relevance_score = round(float(np.clip(relevance_raw * (0.75 + 0.25 * depth_factor), 5.0, 99.0)), 1)
        technical_correctness = round(
            float(np.clip(technical_raw * (0.7 + 0.3 * depth_factor), 5.0, 99.0)), 1
        )
        quality_score = round(
            float(0.40 * relevance_score + 0.45 * technical_correctness + 0.15 * (concept_ratio * 100.0)),
            1,
        )

        # 4. Constructive strengths & actionable suggestions
        strengths: list[str] = []
        if matched_concepts:
            strengths.append(
                f"Correctly covered {len(matched_concepts)}/{total_concepts} core concepts: {', '.join(matched_concepts[:4])}."
            )
        if sim_ref >= 0.25:
            strengths.append("Strong terminology alignment with the domain reference explanation.")
        if 35 <= word_count <= 160:
            strengths.append(f"Well-paced explanation length ({word_count} words) with focused technical detail.")
        if not strengths:
            strengths.append("Addressed the general topic area and attempted a structured explanation.")

        suggestions: list[str] = []
        if missing_concepts:
            suggestions.append(
                f"Incorporate missing key concepts: {', '.join(missing_concepts[:4])}."
            )
        if word_count < 30:
            suggestions.append(
                "Expand your explanation with concrete mechanisms, edge cases, or a practical example."
            )
        if sim_prompt < 0.15:
            suggestions.append(
                "Anchor your opening sentence directly to the specific question prompt before elaborating."
            )
        if quality_score >= 78 and not suggestions:
            suggestions.append(
                "Strong response. Consider mentioning a production trade-off or concrete metric to make it standout."
            )

        return {
            "quality_score": quality_score,
            "relevance_score": relevance_score,
            "technical_correctness": technical_correctness,
            "concept_coverage": round(concept_ratio * 100.0, 1),
            "word_count": word_count,
            "matched_concepts": matched_concepts,
            "missing_concepts": missing_concepts,
            "strengths": strengths,
            "improvement_suggestions": suggestions,
            "recommended_answer": question["reference_answer"],
            "model_details": {
                "vectorizer": "TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)",
                "similarity_metric": "Cosine Similarity",
                "tfidf_question_similarity": round(sim_prompt, 4),
                "tfidf_reference_similarity": round(sim_ref, 4),
            },
        }
