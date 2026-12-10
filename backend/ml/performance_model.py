"""Scikit-learn RandomForestClassifier & LinearRegression pipeline with Pandas EDA."""

from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

FEATURE_COLUMNS = [
    "avg_quality_score",
    "avg_relevance_score",
    "avg_technical_correctness",
    "concept_coverage_ratio",
    "avg_word_count",
    "difficulty_level",
    "completion_rate",
]

READINESS_CLASSES = [
    "Needs Practice",
    "Developing",
    "Job Ready",
    "Strong Candidate",
]


def _ensure_training_csv(csv_path: Path) -> pd.DataFrame:
    """Create a reproducible labeled dataset if not already present on disk."""
    if csv_path.exists():
        return pd.read_csv(csv_path)

    csv_path.parent.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(42)
    n_samples = 600

    # Generate four realistic candidate competency profiles
    profiles = rng.choice([0, 1, 2, 3], size=n_samples, p=[0.22, 0.30, 0.30, 0.18])

    quality = np.zeros(n_samples)
    relevance = np.zeros(n_samples)
    correctness = np.zeros(n_samples)
    coverage = np.zeros(n_samples)
    word_count = np.zeros(n_samples)
    difficulty = rng.choice([1, 2, 3], size=n_samples, p=[0.35, 0.40, 0.25])
    completion = np.zeros(n_samples)

    for idx, p in enumerate(profiles):
        if p == 0:  # Needs Practice
            quality[idx] = rng.normal(38, 9)
            relevance[idx] = rng.normal(42, 11)
            correctness[idx] = rng.normal(34, 10)
            coverage[idx] = rng.normal(0.28, 0.12)
            word_count[idx] = rng.normal(24, 10)
            completion[idx] = rng.normal(0.68, 0.18)
        elif p == 1:  # Developing
            quality[idx] = rng.normal(58, 7)
            relevance[idx] = rng.normal(62, 8)
            correctness[idx] = rng.normal(55, 8)
            coverage[idx] = rng.normal(0.50, 0.11)
            word_count[idx] = rng.normal(46, 14)
            completion[idx] = rng.normal(0.84, 0.12)
        elif p == 2:  # Job Ready
            quality[idx] = rng.normal(75, 6)
            relevance[idx] = rng.normal(78, 7)
            correctness[idx] = rng.normal(74, 7)
            coverage[idx] = rng.normal(0.72, 0.10)
            word_count[idx] = rng.normal(68, 16)
            completion[idx] = rng.normal(0.94, 0.07)
        else:  # Strong Candidate
            quality[idx] = rng.normal(89, 5)
            relevance[idx] = rng.normal(90, 5)
            correctness[idx] = rng.normal(88, 5)
            coverage[idx] = rng.normal(0.88, 0.07)
            word_count[idx] = rng.normal(88, 18)
            completion[idx] = rng.normal(0.98, 0.03)

    df = pd.DataFrame(
        {
            "avg_quality_score": np.round(np.clip(quality, 5, 99), 1),
            "avg_relevance_score": np.round(np.clip(relevance, 5, 99), 1),
            "avg_technical_correctness": np.round(np.clip(correctness, 5, 99), 1),
            "concept_coverage_ratio": np.round(np.clip(coverage, 0.0, 1.0), 3),
            "avg_word_count": np.round(np.clip(word_count, 6, 200), 0).astype(int),
            "difficulty_level": difficulty,
            "completion_rate": np.round(np.clip(completion, 0.2, 1.0), 2),
            "readiness_tier": [READINESS_CLASSES[p] for p in profiles],
        }
    )
    df.to_csv(csv_path, index=False)
    return df


class PerformanceMLPipeline:
    """Trains and serves Scikit-learn models for interview readiness classification
    and historical score trajectory prediction.
    """

    def __init__(self, dataset_path: Path) -> None:
        self.dataset_path = dataset_path
        self.df = _ensure_training_csv(dataset_path)
        self.pipeline = Pipeline(
            [
                ("scaler", StandardScaler()),
                (
                    "classifier",
                    RandomForestClassifier(
                        n_estimators=120,
                        max_depth=8,
                        min_samples_split=4,
                        random_state=42,
                    ),
                ),
            ]
        )
        self.last_updated = datetime.now(timezone.utc).isoformat()
        self.metrics: dict[str, Any] = {}
        self.eda_summary: dict[str, Any] = {}
        self._train_and_evaluate()

    def _train_and_evaluate(self) -> None:
        X = self.df[FEATURE_COLUMNS]
        y = self.df["readiness_tier"]

        # Exploratory Data Analysis via Pandas
        missing_count = int(self.df.isna().sum().sum())
        class_counts = y.value_counts().reindex(READINESS_CLASSES, fill_value=0).to_dict()
        numeric_stats = {}
        for col in FEATURE_COLUMNS:
            series = self.df[col]
            numeric_stats[col] = {
                "mean": round(float(series.mean()), 3),
                "std": round(float(series.std()), 3),
                "min": round(float(series.min()), 3),
                "max": round(float(series.max()), 3),
            }

        tier_rank = {name: idx for idx, name in enumerate(READINESS_CLASSES)}
        encoded_target = y.map(tier_rank)
        correlations = {
            col: round(float(self.df[col].corr(encoded_target)), 3)
            for col in FEATURE_COLUMNS
        }

        self.eda_summary = {
            "dataset_name": self.dataset_path.name,
            "total_records": int(len(self.df)),
            "feature_count": len(FEATURE_COLUMNS),
            "target_classes": READINESS_CLASSES,
            "missing_values": missing_count,
            "class_distribution": [
                {"tier": k, "count": int(v)} for k, v in class_counts.items()
            ],
            "feature_stats": numeric_stats,
            "target_correlations": correlations,
        }

        # Train / Test Split + 5-Fold Stratified Cross-Validation
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        self.pipeline.fit(X_train, y_train)
        y_pred = self.pipeline.predict(X_test)

        cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
        cv_scores = cross_val_score(self.pipeline, X, y, cv=cv, scoring="accuracy")

        cm = confusion_matrix(y_test, y_pred, labels=READINESS_CLASSES)
        rf_model: RandomForestClassifier = self.pipeline.named_steps["classifier"]
        importances = rf_model.feature_importances_

        self.metrics = {
            "train_samples": int(len(X_train)),
            "test_samples": int(len(X_test)),
            "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
            "precision_weighted": round(
                float(precision_score(y_test, y_pred, average="weighted", zero_division=0)),
                4,
            ),
            "recall_weighted": round(
                float(recall_score(y_test, y_pred, average="weighted", zero_division=0)),
                4,
            ),
            "f1_weighted": round(
                float(f1_score(y_test, y_pred, average="weighted", zero_division=0)),
                4,
            ),
            "cv_accuracy_mean": round(float(cv_scores.mean()), 4),
            "cv_accuracy_std": round(float(cv_scores.std()), 4),
            "confusion_matrix": {
                "labels": READINESS_CLASSES,
                "matrix": cm.tolist(),
            },
            "feature_importances": sorted(
                [
                    {"feature": col, "importance": round(float(imp), 4)}
                    for col, imp in zip(FEATURE_COLUMNS, importances)
                ],
                key=lambda item: item["importance"],
                reverse=True,
            ),
        }

    def predict_readiness(
        self,
        avg_quality_score: float,
        avg_relevance_score: float,
        avg_technical_correctness: float,
        concept_coverage_ratio: float,
        avg_word_count: float,
        difficulty_level: float,
        completion_rate: float,
    ) -> dict[str, Any]:
        sample_df = pd.DataFrame(
            [
                {
                    "avg_quality_score": avg_quality_score,
                    "avg_relevance_score": avg_relevance_score,
                    "avg_technical_correctness": avg_technical_correctness,
                    "concept_coverage_ratio": concept_coverage_ratio,
                    "avg_word_count": avg_word_count,
                    "difficulty_level": difficulty_level,
                    "completion_rate": completion_rate,
                }
            ]
        )
        predicted_tier = str(self.pipeline.predict(sample_df)[0])
        probs = self.pipeline.predict_proba(sample_df)[0]
        class_names = list(self.pipeline.classes_)
        probabilities = sorted(
            [
                {"tier": cls, "probability": round(float(prob), 4)}
                for cls, prob in zip(class_names, probs)
            ],
            key=lambda x: x["probability"],
            reverse=True,
        )
        return {
            "predicted_tier": predicted_tier,
            "confidence": round(float(max(probs)), 4),
            "probabilities": probabilities,
        }

    def predict_score_trajectory(self, historical_scores: list[float]) -> dict[str, Any] | None:
        """Fit Scikit-learn LinearRegression on chronological scores when >= 2 sessions exist."""
        if len(historical_scores) < 2:
            return None

        X_idx = np.arange(1, len(historical_scores) + 1).reshape(-1, 1)
        y_scores = np.array(historical_scores, dtype=float)

        reg = LinearRegression()
        reg.fit(X_idx, y_scores)

        next_x = np.array([[len(historical_scores) + 1]])
        next_pred = float(np.clip(reg.predict(next_x)[0], 0.0, 100.0))
        slope = float(reg.coef_[0])

        return {
            "algorithm": "LinearRegression (Scikit-learn)",
            "sessions_analyzed": len(historical_scores),
            "trend_slope_per_session": round(slope, 2),
            "predicted_next_score": round(next_pred, 1),
            "r2_score": round(float(reg.score(X_idx, y_scores)), 4),
        }
