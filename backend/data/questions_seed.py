"""Curated technical interview question bank for FastAPI + Scikit-learn backend."""

QUESTIONS_SEED = [
    # Python & Programming
    {
        "id": "q-py-01",
        "title": "Python Decorators and Closures",
        "question": "Explain how decorators work in Python. How do closures enable decorators to wrap functions, and what role does functools.wraps play?",
        "role": "Python Developer",
        "roles": ["Python Developer", "Full Stack Developer", "Machine Learning Engineer"],
        "category": "Programming",
        "language": "Python",
        "difficulty": "Intermediate",
        "tags": ["Python", "Decorators", "Closures", "Higher-Order Functions"],
        "key_concepts": [
            "first-class functions",
            "closure",
            "wrapper function",
            "functools.wraps",
            "metadata preservation",
            "args and kwargs",
        ],
        "reference_answer": (
            "In Python, functions are first-class objects, meaning they can be passed as arguments and returned from other functions. "
            "A decorator is a higher-order function that takes a target function, defines an inner wrapper function using *args and **kwargs, "
            "adds behavior before or after calling the original function, and returns the wrapper. Closures allow the inner wrapper function to "
            "retain access to the original function reference even after the outer decorator finishes executing. Using @functools.wraps(func) "
            "copies metadata such as __name__ and __doc__ from the wrapped function to the wrapper."
        ),
    },
    {
        "id": "q-py-02",
        "title": "Generators vs Lists & Memory Efficiency",
        "question": "What is the difference between a Python list comprehension and a generator expression? When would you choose yield over returning a list?",
        "role": "Python Developer",
        "roles": ["Python Developer", "Data Scientist", "Data Analyst"],
        "category": "Programming",
        "language": "Python",
        "difficulty": "Beginner",
        "tags": ["Python", "Generators", "Lazy Evaluation", "Memory"],
        "key_concepts": [
            "lazy evaluation",
            "yield",
            "memory efficiency",
            "iterator protocol",
            "streaming",
            "single pass",
        ],
        "reference_answer": (
            "A list comprehension evaluates all elements eagerly and stores the full collection in memory, whereas a generator expression "
            "or a function using yield produces items lazily one at a time via the iterator protocol. You should choose yield when processing "
            "large datasets, file streams, or infinite sequences where holding all items in memory is expensive or unnecessary, keeping in mind "
            "that a generator can only be iterated once."
        ),
    },
    {
        "id": "q-py-03",
        "title": "Global Interpreter Lock (GIL) & Concurrency",
        "question": "What is the Python GIL, how does it affect multithreading vs multiprocessing, and when is asyncio preferred?",
        "role": "Python Developer",
        "roles": ["Python Developer", "Full Stack Developer"],
        "category": "Technical",
        "language": "Python",
        "difficulty": "Advanced",
        "tags": ["Python", "GIL", "Concurrency", "Asyncio"],
        "key_concepts": [
            "mutex",
            "single thread bytecode",
            "cpu-bound",
            "multiprocessing",
            "io-bound",
            "asyncio event loop",
        ],
        "reference_answer": (
            "The Global Interpreter Lock (GIL) in CPython is a mutex that allows only one thread to execute Python bytecode at a time per process, "
            "protecting memory management. For CPU-bound workloads, Python threads do not achieve true multi-core parallelism, so multiprocessing "
            "with separate processes or C extensions is preferred. For I/O-bound tasks such as network or database calls, threads or asyncio's "
            "single-threaded cooperative event loop handle high concurrency efficiently without process overhead."
        ),
    },
    {
        "id": "q-py-04",
        "title": "Mutable Default Arguments Pitfall",
        "question": "Why is using a mutable object like a list or dictionary as a default function argument in Python dangerous, and how do you fix it?",
        "role": "Python Developer",
        "roles": ["Python Developer", "Data Scientist", "Machine Learning Engineer"],
        "category": "Programming",
        "language": "Python",
        "difficulty": "Beginner",
        "tags": ["Python", "Functions", "Scoping", "Best Practices"],
        "key_concepts": [
            "function definition time",
            "shared state",
            "mutable default",
            "None sentinel",
            "initialize inside body",
        ],
        "reference_answer": (
            "Default parameter values in Python are evaluated once at function definition time, not each time the function is called. "
            "If a mutable object such as a list or dict is used as a default, every call that omits the argument shares and mutates the same instance. "
            "The standard fix is to use None as the default sentinel and create a new list or dictionary inside the function body when the parameter is None."
        ),
    },
    # Machine Learning
    {
        "id": "q-ml-01",
        "title": "Bias-Variance Tradeoff",
        "question": "Explain the bias-variance tradeoff in supervised machine learning. How do underfitting and overfitting relate to model complexity?",
        "role": "Machine Learning Engineer",
        "roles": ["Machine Learning Engineer", "Data Scientist"],
        "category": "Machine Learning",
        "language": "Python",
        "difficulty": "Beginner",
        "tags": ["Bias-Variance", "Overfitting", "Underfitting", "Generalization"],
        "key_concepts": [
            "bias",
            "variance",
            "underfitting",
            "overfitting",
            "model complexity",
            "generalization error",
        ],
        "reference_answer": (
            "Bias is the error from overly simplistic assumptions in the learning algorithm, causing underfitting where the model misses underlying patterns "
            "on both training and test data. Variance is the model's sensitivity to small fluctuations in the training set, causing overfitting where training "
            "error is low but test error is high. Increasing model complexity generally reduces bias and increases variance; the goal is finding the sweet spot "
            "that minimizes total generalization error using techniques like cross-validation and regularization."
        ),
    },
    {
        "id": "q-ml-02",
        "title": "Preventing Data Leakage in Pipelines",
        "question": "What is data leakage in a machine learning workflow, and how does Scikit-learn's Pipeline help prevent it during cross-validation?",
        "role": "Machine Learning Engineer",
        "roles": ["Machine Learning Engineer", "Data Scientist"],
        "category": "Machine Learning",
        "language": "Python",
        "difficulty": "Intermediate",
        "tags": ["Data Leakage", "Scikit-learn", "Pipeline", "Cross-Validation"],
        "key_concepts": [
            "test information leak",
            "fit on train only",
            "StandardScaler",
            "Pipeline",
            "cross-validation",
            "transform",
        ],
        "reference_answer": (
            "Data leakage occurs when information from outside the training set—such as validation or test data—influences feature preprocessing or model training, "
            "producing overly optimistic evaluation metrics. For example, fitting StandardScaler or an imputer on the entire dataset before splitting leaks test statistics. "
            "Wrapping preprocessing transformers and the estimator inside a Scikit-learn Pipeline ensures fit() is called only on each training fold during cross-validation, "
            "while validation folds only receive transform()."
        ),
    },
    {
        "id": "q-ml-03",
        "title": "Precision, Recall, F1-Score & Imbalanced Data",
        "question": "Why is accuracy misleading on imbalanced classification datasets? Compare precision, recall, F1-score, and ROC-AUC.",
        "role": "Data Scientist",
        "roles": ["Data Scientist", "Machine Learning Engineer", "Data Analyst"],
        "category": "Machine Learning",
        "language": "Python",
        "difficulty": "Intermediate",
        "tags": ["Evaluation Metrics", "Imbalanced Data", "Precision-Recall", "Classification"],
        "key_concepts": [
            "class imbalance",
            "false positives",
            "false negatives",
            "precision",
            "recall",
            "harmonic mean",
        ],
        "reference_answer": (
            "On an imbalanced dataset where 98% of samples belong to the negative class, a model predicting all negatives achieves 98% accuracy while missing every positive case. "
            "Precision measures how many predicted positives are truly positive (controlling false positives), while recall measures how many actual positives were captured "
            "(controlling false negatives). F1-score is the harmonic mean of precision and recall, balancing both. PR-AUC is often more informative than ROC-AUC under severe skew."
        ),
    },
    {
        "id": "q-ml-04",
        "title": "Random Forest Bagging vs Gradient Boosting",
        "question": "Compare Random Forest and Gradient Boosting in terms of training strategy, variance/bias reduction, and hyperparameter sensitivity.",
        "role": "Machine Learning Engineer",
        "roles": ["Machine Learning Engineer", "Data Scientist"],
        "category": "Machine Learning",
        "language": "Python",
        "difficulty": "Advanced",
        "tags": ["Ensemble Methods", "Random Forest", "Gradient Boosting", "Trees"],
        "key_concepts": [
            "bagging",
            "parallel trees",
            "bootstrap sampling",
            "sequential residuals",
            "variance reduction",
            "learning rate",
        ],
        "reference_answer": (
            "Random Forest uses bagging: it trains many deep decision trees independently in parallel on bootstrap samples with random feature subsets, averaging predictions "
            "to primarily reduce variance. Gradient Boosting builds shallow trees sequentially, where each new tree fits the negative gradient (pseudo-residuals) of the loss function "
            "from previous trees, reducing bias. Random Forest is robust and easier to tune, whereas Gradient Boosting often achieves higher accuracy with careful tuning of learning rate, "
            "tree depth, and early stopping to prevent overfitting."
        ),
    },
    {
        "id": "q-ml-05",
        "title": "TF-IDF Vectorization & Text Similarity",
        "question": "How does TF-IDF work for text representation, and why is cosine similarity commonly paired with TF-IDF vectors?",
        "role": "Machine Learning Engineer",
        "roles": ["Machine Learning Engineer", "Data Scientist"],
        "category": "Machine Learning",
        "language": "Python",
        "difficulty": "Intermediate",
        "tags": ["NLP", "TF-IDF", "Cosine Similarity", "Feature Engineering"],
        "key_concepts": [
            "term frequency",
            "inverse document frequency",
            "common word downweighting",
            "document length normalization",
            "angle between vectors",
        ],
        "reference_answer": (
            "TF-IDF multiplies a term's frequency in a document (TF) by the inverse document frequency (IDF), which scales down words appearing across many documents and highlights "
            "distinctive terms. Cosine similarity measures the cosine of the angle between two TF-IDF vectors rather than Euclidean distance, making similarity invariant to document length "
            "so shorter and longer texts with shared key vocabulary still align closely."
        ),
    },
    {
        "id": "q-ml-06",
        "title": "L1 (Lasso) vs L2 (Ridge) Regularization",
        "question": "Explain the mathematical and practical differences between L1 (Lasso) and L2 (Ridge) regularization in linear models.",
        "role": "Data Scientist",
        "roles": ["Data Scientist", "Machine Learning Engineer"],
        "category": "Machine Learning",
        "language": "Python",
        "difficulty": "Intermediate",
        "tags": ["Regularization", "Lasso", "Ridge", "Feature Selection"],
        "key_concepts": [
            "penalty term",
            "absolute weights",
            "squared weights",
            "sparsity",
            "feature selection",
            "multicollinearity",
        ],
        "reference_answer": (
            "Ridge (L2) regularization adds a penalty proportional to the sum of squared coefficients, shrinking weights smoothly toward zero and handling multicollinearity well "
            "without dropping features entirely. Lasso (L1) adds a penalty proportional to the sum of absolute coefficients, whose diamond-shaped constraint region forces weak feature "
            "coefficients to become exactly zero, producing sparse models and performing automatic feature selection."
        ),
    },
    # Data Science & Statistics
    {
        "id": "q-ds-01",
        "title": "Exploratory Data Analysis & Missing Values",
        "question": "Walk through your systematic approach to Exploratory Data Analysis (EDA) on a new tabular dataset, including handling missing values and outliers.",
        "role": "Data Scientist",
        "roles": ["Data Scientist", "Data Analyst", "Machine Learning Engineer"],
        "category": "Data Science",
        "language": "Python",
        "difficulty": "Beginner",
        "tags": ["EDA", "Pandas", "Data Cleaning", "Missing Values"],
        "key_concepts": [
            "data types and shapes",
            "missingness mechanism",
            "imputation",
            "distribution analysis",
            "IQR or z-score outliers",
            "target leakage check",
        ],
        "reference_answer": (
            "Start by inspecting dataset shape, schema, duplicate rows, and summary statistics using Pandas. Analyze missing value percentages and whether missingness is MCAR, MAR, or MNAR "
            "before choosing deletion, median/mode imputation, or missing-indicator flags. Inspect univariate distributions and bivariate correlations with the target, identify outliers via IQR "
            "or domain thresholds rather than blindly dropping them, and verify no leaky post-outcome columns are present."
        ),
    },
    {
        "id": "q-ds-02",
        "title": "Feature Scaling: Standardization vs Normalization",
        "question": "When is feature scaling required, and how do you choose between StandardScaler (Z-score) and MinMaxScaler?",
        "role": "Data Scientist",
        "roles": ["Data Scientist", "Machine Learning Engineer", "Data Analyst"],
        "category": "Data Science",
        "language": "Python",
        "difficulty": "Beginner",
        "tags": ["Feature Engineering", "Preprocessing", "Scaling", "Scikit-learn"],
        "key_concepts": [
            "distance-based models",
            "gradient descent",
            "mean zero unit variance",
            "bounded range",
            "outlier sensitivity",
            "tree invariance",
        ],
        "reference_answer": (
            "Feature scaling is critical for gradient-based models (linear/logistic regression, neural networks) and distance-based algorithms (KNN, SVM, K-Means), whereas tree-based models "
            "are invariant to monotonic scaling. StandardScaler centers features to mean 0 and standard deviation 1 and is less distorted by moderate outliers, making it the default for most ML pipelines. "
            "MinMaxScaler compresses values into [0, 1], useful for bounded inputs like image pixels, though sensitive to extreme outliers."
        ),
    },
    {
        "id": "q-ds-03",
        "title": "Hypothesis Testing, p-value & A/B Testing",
        "question": "How do you design an A/B test, and how do you interpret the p-value and statistical power in plain business terms?",
        "role": "Data Analyst",
        "roles": ["Data Analyst", "Data Scientist"],
        "category": "Statistics",
        "language": "General",
        "difficulty": "Intermediate",
        "tags": ["Statistics", "A/B Testing", "Hypothesis Testing", "p-value"],
        "key_concepts": [
            "null hypothesis",
            "randomization",
            "sample size and power",
            "p-value definition",
            "significance level alpha",
            "practical significance",
        ],
        "reference_answer": (
            "Define a clear primary metric, null hypothesis, minimum detectable effect (MDE), significance level (alpha, typically 0.05), and desired statistical power (typically 80%) to compute sample size before launch. "
            "Randomly split users to avoid selection bias. The p-value is the probability of observing a difference at least as extreme as the measured result assuming the null hypothesis is true. "
            "Even if p < 0.05, evaluate practical business significance against implementation cost."
        ),
    },
    {
        "id": "q-ds-04",
        "title": "Correlation vs Causation & Confounders",
        "question": "Why does correlation not imply causation? Give an example of a confounding variable and how you control for it in observational data.",
        "role": "Data Analyst",
        "roles": ["Data Analyst", "Data Scientist"],
        "category": "Statistics",
        "language": "General",
        "difficulty": "Beginner",
        "tags": ["Statistics", "Causality", "Confounding", "Analytics"],
        "key_concepts": [
            "confounding variable",
            "spurious correlation",
            "randomized experiment",
            "stratification",
            "regression control",
        ],
        "reference_answer": (
            "Two variables can correlate due to coincidence, reverse causality, or a hidden third variable (a confounder) driving both—for instance, ice cream sales and drowning rates both rise in summer due to temperature. "
            "In observational data where randomized controlled trials are impractical, analysts control for confounders using stratification, propensity score matching, difference-in-differences, or multivariable regression."
        ),
    },
    # SQL
    {
        "id": "q-sql-01",
        "title": "SQL Window Functions vs GROUP BY",
        "question": "Explain the difference between GROUP BY and window functions (OVER, PARTITION BY). When would you use ROW_NUMBER() vs RANK() vs DENSE_RANK()?",
        "role": "Data Analyst",
        "roles": ["Data Analyst", "Data Scientist", "Full Stack Developer", "Python Developer"],
        "category": "SQL",
        "language": "SQL",
        "difficulty": "Intermediate",
        "tags": ["SQL", "Window Functions", "GROUP BY", "Analytics"],
        "key_concepts": [
            "row preservation",
            "PARTITION BY",
            "ROW_NUMBER unique",
            "RANK gaps",
            "DENSE_RANK no gaps",
        ],
        "reference_answer": (
            "GROUP BY collapses multiple rows into a single summary row per group, whereas window functions compute aggregates or rankings across a PARTITION BY window while preserving every individual row. "
            "ROW_NUMBER() assigns a unique sequential integer even for ties; RANK() assigns identical ranks to ties and skips subsequent numbers (1, 1, 3); DENSE_RANK() assigns identical ranks to ties without gaps (1, 1, 2)."
        ),
    },
    {
        "id": "q-sql-02",
        "title": "JOIN Types and NULL Behavior",
        "question": "Contrast INNER JOIN, LEFT JOIN, and FULL OUTER JOIN, and explain why filtering a LEFT JOINed table in the WHERE clause can silently turn it into an INNER JOIN.",
        "role": "Data Analyst",
        "roles": ["Data Analyst", "Data Scientist", "Java Developer", "Full Stack Developer"],
        "category": "SQL",
        "language": "SQL",
        "difficulty": "Beginner",
        "tags": ["SQL", "JOIN", "NULL Handling", "Query Logic"],
        "key_concepts": [
            "matching rows",
            "unmatched left rows",
            "NULL columns",
            "WHERE vs ON filter",
            "implicit inner join",
        ],
        "reference_answer": (
            "INNER JOIN returns only rows with matching keys in both tables; LEFT JOIN keeps all rows from the left table and fills unmatched right columns with NULL; FULL OUTER JOIN retains unmatched rows from both sides. "
            "If you put a condition on a right-table column inside the WHERE clause (e.g., WHERE r.status = 'active'), rows where the right side is NULL fail the predicate and are removed, effectively turning the LEFT JOIN into an INNER JOIN. "
            "Right-table filters should go inside the ON clause instead."
        ),
    },
    {
        "id": "q-sql-03",
        "title": "Query Optimization and Indexing",
        "question": "How do B-Tree indexes speed up SQL queries, and what are common reasons an index might not be used by the query planner?",
        "role": "Full Stack Developer",
        "roles": ["Full Stack Developer", "Data Analyst", "Java Developer", "Python Developer"],
        "category": "SQL",
        "language": "SQL",
        "difficulty": "Advanced",
        "tags": ["SQL", "Indexing", "B-Tree", "Performance"],
        "key_concepts": [
            "balanced tree lookup",
            "full table scan",
            "function on indexed column",
            "leading wildcard LIKE",
            "composite index order",
            "write overhead",
        ],
        "reference_answer": (
            "A B-Tree index stores sorted key pointers, allowing logarithmic O(log n) lookups instead of linear full table scans, at the cost of extra storage and slower writes. "
            "The optimizer may skip an index when predicates wrap the column in a function (e.g., LOWER(email)), use a leading wildcard (LIKE '%abc'), violate the leftmost prefix rule of a composite index, "
            "or when table cardinality is low enough that a sequential scan is cheaper."
        ),
    },
    # DSA & OOP
    {
        "id": "q-dsa-01",
        "title": "Hash Tables, Collisions & Complexity",
        "question": "How does a hash table achieve O(1) average lookup time? Discuss hash collisions, load factor, and worst-case complexity.",
        "role": "Full Stack Developer",
        "roles": ["Full Stack Developer", "Python Developer", "Java Developer"],
        "category": "DSA",
        "language": "General",
        "difficulty": "Beginner",
        "tags": ["DSA", "Hash Table", "Time Complexity", "Data Structures"],
        "key_concepts": [
            "hash function",
            "bucket array",
            "chaining or open addressing",
            "load factor resizing",
            "O(n) worst case",
        ],
        "reference_answer": (
            "A hash table maps keys via a hash function into array bucket indices, enabling O(1) expected lookup, insertion, and deletion. Collisions occur when two keys hash to the same bucket, "
            "resolved via separate chaining (linked lists/buckets) or open addressing (probing). When the load factor exceeds a threshold, the table resizes and rehashes entries. In the worst case where all keys collide, operations degrade to O(n)."
        ),
    },
    {
        "id": "q-dsa-02",
        "title": "BFS vs DFS Graph Traversal",
        "question": "Compare Breadth-First Search (BFS) and Depth-First Search (DFS) in terms of data structures, space complexity, and ideal use cases.",
        "role": "Java Developer",
        "roles": ["Java Developer", "Python Developer", "Full Stack Developer"],
        "category": "DSA",
        "language": "General",
        "difficulty": "Intermediate",
        "tags": ["DSA", "Graphs", "BFS", "DFS"],
        "key_concepts": [
            "queue FIFO",
            "stack or recursion",
            "shortest unweighted path",
            "cycle detection",
            "topological sort",
            "visited set",
        ],
        "reference_answer": (
            "BFS explores neighbors level by level using a FIFO queue and a visited set, guaranteeing the shortest path in unweighted graphs, though space can grow with graph breadth. "
            "DFS explores as deep as possible along a branch before backtracking using recursion or an explicit stack, using space proportional to recursion depth; it is ideal for topological sorting, cycle detection, and connected components."
        ),
    },
    {
        "id": "q-oop-01",
        "title": "SOLID Principles in Practice",
        "question": "Explain the Single Responsibility Principle and Dependency Inversion Principle from SOLID with a practical backend service example.",
        "role": "Java Developer",
        "roles": ["Java Developer", "Full Stack Developer", "Python Developer"],
        "category": "OOP",
        "language": "Java",
        "difficulty": "Intermediate",
        "tags": ["OOP", "SOLID", "Architecture", "Clean Code"],
        "key_concepts": [
            "single reason to change",
            "separation of concerns",
            "abstractions over concretions",
            "dependency injection",
            "testability",
        ],
        "reference_answer": (
            "The Single Responsibility Principle states that a class or module should have one cohesive responsibility and one reason to change—for instance, separating order pricing logic from email notification sending. "
            "The Dependency Inversion Principle states that high-level business modules should depend on abstractions (interfaces) rather than concrete low-level implementations, enabling dependency injection and easy mocking in unit tests."
        ),
    },
    {
        "id": "q-oop-02",
        "title": "Polymorphism vs Composition over Inheritance",
        "question": "Why do software engineers often prefer composition over inheritance? How do interfaces or abstract classes support polymorphism?",
        "role": "Java Developer",
        "roles": ["Java Developer", "Python Developer", "Full Stack Developer"],
        "category": "OOP",
        "language": "Java",
        "difficulty": "Intermediate",
        "tags": ["OOP", "Composition", "Inheritance", "Polymorphism"],
        "key_concepts": [
            "tight coupling",
            "fragile base class",
            "has-a vs is-a",
            "runtime polymorphism",
            "interfaces",
        ],
        "reference_answer": (
            "Deep inheritance hierarchies tightly couple subclasses to parent internals (the fragile base class problem) and restrict single-inheritance languages. Composition ('has-a') builds flexible behavior by combining smaller components "
            "and swapping implementations at runtime. Interfaces and abstract classes still provide runtime polymorphism so callers interact with a shared contract without knowing the concrete class."
        ),
    },
    # Web Development & FastAPI / Full Stack
    {
        "id": "q-web-01",
        "title": "REST API Design & Idempotency",
        "question": "What makes a REST API method idempotent? Contrast PUT, PATCH, and POST, and explain appropriate HTTP status codes.",
        "role": "Full Stack Developer",
        "roles": ["Full Stack Developer", "Python Developer", "Java Developer"],
        "category": "Web Development",
        "language": "General",
        "difficulty": "Beginner",
        "tags": ["REST API", "HTTP", "Idempotency", "Backend"],
        "key_concepts": [
            "same final state",
            "POST non-idempotent",
            "PUT full replace",
            "PATCH partial update",
            "status codes 200 201 400 404",
        ],
        "reference_answer": (
            "An operation is idempotent if executing it multiple times produces the same server state as executing it once. GET, PUT, and DELETE are idempotent, whereas POST creates new resources and is not idempotent. "
            "PUT replaces an entire resource, while PATCH applies partial updates. Good REST APIs return accurate status codes such as 200 OK, 201 Created, 400/422 for validation errors, and 404 Not Found."
        ),
    },
    {
        "id": "q-web-02",
        "title": "React State, Effect Cleanup & Re-renders",
        "question": "What causes unnecessary re-renders in React, and how do dependency arrays and cleanup functions in useEffect prevent bugs?",
        "role": "Full Stack Developer",
        "roles": ["Full Stack Developer"],
        "category": "Web Development",
        "language": "JavaScript/TypeScript",
        "difficulty": "Intermediate",
        "tags": ["React", "TypeScript", "Hooks", "Performance"],
        "key_concepts": [
            "state or prop change",
            "referential equality",
            "useMemo useCallback",
            "stale closure",
            "cleanup prevents memory leaks",
        ],
        "reference_answer": (
            "React components re-render when their state changes, parent re-renders, or context values change; creating new object/function references on every render can invalidate child memoization. "
            "Accurate dependency arrays in useEffect prevent stale closures, and returning a cleanup function cancels timers, event listeners, or in-flight requests on unmount or dependency change to prevent memory leaks and race conditions."
        ),
    },
    {
        "id": "q-web-03",
        "title": "CORS and Authentication Tokens",
        "question": "Why do browsers enforce CORS, and how does a FastAPI backend safely allow requests from a separate React frontend origin?",
        "role": "Full Stack Developer",
        "roles": ["Full Stack Developer", "Python Developer"],
        "category": "Web Development",
        "language": "Python",
        "difficulty": "Beginner",
        "tags": ["CORS", "FastAPI", "Security", "Browser"],
        "key_concepts": [
            "same-origin policy",
            "preflight OPTIONS",
            "Access-Control-Allow-Origin",
            "CORSMiddleware",
            "explicit origins",
        ],
        "reference_answer": (
            "Cross-Origin Resource Sharing (CORS) relaxes the browser's Same-Origin Policy so a web app on one origin (e.g., localhost:5173) can call an API on another origin (e.g., localhost:8000). "
            "For non-simple requests, the browser sends an OPTIONS preflight request first. In FastAPI, CORSMiddleware configures allowed origins, methods, and headers—explicitly listing trusted frontend origins in production rather than wildcard '*' when credentials are used."
        ),
    },
    # Technical & HR
    {
        "id": "q-hr-01",
        "title": "STAR Method: Debugging a Complex Issue",
        "question": "Tell me about a challenging technical bug or data quality issue you encountered in a project. How did you diagnose and resolve it?",
        "role": "Python Developer",
        "roles": [
            "Python Developer",
            "Data Scientist",
            "Machine Learning Engineer",
            "Full Stack Developer",
            "Data Analyst",
            "Java Developer",
        ],
        "category": "HR",
        "language": "General",
        "difficulty": "Beginner",
        "tags": ["Behavioral", "STAR Method", "Debugging", "Communication"],
        "key_concepts": [
            "situation and context",
            "root cause analysis",
            "reproduction steps",
            "measurable outcome",
            "preventive fix",
        ],
        "reference_answer": (
            "Structure your answer using STAR (Situation, Task, Action, Result): briefly describe the system or dataset context, explain how you isolated and reproduced the root cause using logs, tests, or EDA checks, "
            "detail the fix you implemented, and conclude with a concrete outcome such as improved accuracy, latency reduction, or automated regression tests added to prevent recurrence."
        ),
    },
    {
        "id": "q-hr-02",
        "title": "Explaining Technical Trade-offs to Non-Technical Stakeholders",
        "question": "How do you communicate model uncertainty, limitations, or engineering trade-offs to a product manager or non-technical stakeholder?",
        "role": "Data Scientist",
        "roles": [
            "Data Scientist",
            "Data Analyst",
            "Machine Learning Engineer",
            "Full Stack Developer",
        ],
        "category": "HR",
        "language": "General",
        "difficulty": "Intermediate",
        "tags": ["Communication", "Stakeholders", "Product Thinking", "Behavioral"],
        "key_concepts": [
            "business impact",
            "avoid jargon",
            "clear options and risks",
            "confidence intervals or error cost",
            "actionable recommendation",
        ],
        "reference_answer": (
            "Translate technical metrics into business impact—for example, framing false positives vs false negatives as customer friction vs missed fraud rather than raw F1 scores. "
            "Present clear options with timelines, risks, and expected outcomes without jargon, highlight assumptions honestly, and conclude with a concrete recommendation."
        ),
    },
    {
        "id": "q-tech-01",
        "title": "End-to-End ML Deployment & Monitoring",
        "question": "What happens after a Scikit-learn model achieves high validation accuracy? Describe how you serve it via FastAPI and monitor it for drift.",
        "role": "Machine Learning Engineer",
        "roles": ["Machine Learning Engineer", "Data Scientist", "Python Developer"],
        "category": "Technical",
        "language": "Python",
        "difficulty": "Advanced",
        "tags": ["MLOps", "FastAPI", "Model Drift", "Deployment"],
        "key_concepts": [
            "serialization joblib",
            "input schema validation",
            "latency and error logging",
            "data drift",
            "concept drift",
            "retraining pipeline",
        ],
        "reference_answer": (
            "Serialize the complete preprocessing and model Pipeline (e.g., with joblib) so training and inference transforms stay identical. Load the model once at FastAPI startup, validate payloads strictly with Pydantic schemas, "
            "and log predictions, latency, and input feature distributions. Monitor for data drift (shifting input distributions) and concept drift (degrading real-world accuracy) to trigger scheduled retraining."
        ),
    },
    {
        "id": "q-tech-02",
        "title": "Java Streams, Optional & Immutability",
        "question": "How do Java Streams and Optional improve code clarity and null safety compared to imperative loops and null checks?",
        "role": "Java Developer",
        "roles": ["Java Developer"],
        "category": "Technical",
        "language": "Java",
        "difficulty": "Beginner",
        "tags": ["Java", "Streams", "Optional", "Functional Style"],
        "key_concepts": [
            "declarative pipeline",
            "lazy intermediate operations",
            "terminal operation",
            "explicit absence",
            "NullPointerException prevention",
        ],
        "reference_answer": (
            "Java Streams let you express filtering, mapping, and reductions declaratively with lazy intermediate operations evaluated only when a terminal operation runs. "
            "Optional explicitly models the possible absence of a return value, encouraging callers to handle missing values via orElse, orElseThrow, or map instead of risking unexpected NullPointerExceptions."
        ),
    },
    {
        "id": "q-sql-04",
        "title": "CTEs vs Subqueries & Analytical Queries",
        "question": "When do you prefer Common Table Expressions (CTEs) over nested subqueries, and how would you write a query to find the top 3 earners per department?",
        "role": "Data Analyst",
        "roles": ["Data Analyst", "Data Scientist", "Python Developer", "Java Developer"],
        "category": "SQL",
        "language": "SQL",
        "difficulty": "Intermediate",
        "tags": ["SQL", "CTE", "Window Functions", "Readability"],
        "key_concepts": [
            "WITH clause",
            "readability and modularity",
            "DENSE_RANK",
            "PARTITION BY department",
            "filter rank <= 3",
        ],
        "reference_answer": (
            "CTEs (WITH clauses) break complex multi-step transformations into named, readable blocks and can be referenced multiple times or used recursively. "
            "To find the top 3 earners per department, compute DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) inside a CTE, then select rows in the outer query where the rank is <= 3."
        ),
    },
    {
        "id": "q-ml-07",
        "title": "Cross-Validation Strategies (K-Fold vs Stratified)",
        "question": "Why is Stratified K-Fold cross-validation preferred over standard K-Fold for classification tasks, and when is TimeSeriesSplit required?",
        "role": "Data Scientist",
        "roles": ["Data Scientist", "Machine Learning Engineer"],
        "category": "Machine Learning",
        "language": "Python",
        "difficulty": "Intermediate",
        "tags": ["Cross-Validation", "StratifiedKFold", "Time Series", "Scikit-learn"],
        "key_concepts": [
            "class proportion preservation",
            "imbalanced folds",
            "temporal ordering",
            "future leakage",
            "TimeSeriesSplit",
        ],
        "reference_answer": (
            "Stratified K-Fold preserves the original target class distribution inside every fold, preventing a fold from having too few minority-class examples and yielding more reliable variance estimates. "
            "For chronological or time-series data, standard or stratified K-Fold leaks future observations into past training folds, so TimeSeriesSplit must be used to always train on past windows and validate on future windows."
        ),
    },
]
