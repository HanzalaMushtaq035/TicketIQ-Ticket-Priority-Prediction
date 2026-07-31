# TicketIQ — Intelligent IT Support Ticket Priority Prediction

**TicketIQ** is an educational Machine Learning system designed to analyze historical IT support helpdesk tickets and predict the priority of new incoming issues. 

**Deployed On** : https://ticketiq-six.vercel.app/

This project is **Project #3** in a Machine Learning portfolio. It is designed to demonstrate advanced boosting techniques on tabular data, complementing previous portfolio projects:
*   **Project #1 (BurnoutGuard)**: Random Forest Classifier (Bagging / Tabular Classification)
*   **Project #2 (JobShield)**: Logistic Regression + TF-IDF (NLP / Binary Classification)
*   **Project #3 (TicketIQ)**: XGBoost Classifier (Gradient Boosting / Multiclass Tabular Classification)

---

## 1. Project Objectives
*   Analyze a historical helpdesk dataset with 1,000,000 records.
*   Implement a robust end-to-end Machine Learning pipeline utilizing the **XGBoost** Classifier.
*   Avoid data leakage by excluding post-resolution and post-creation fields.
*   Deliver a clean, professional, light-themed React dashboard displaying real model metrics, evaluation plots, and an interactive prediction demo interface.
*   Provide a beginner-friendly codebase that is easy to defend in an academic viva.

---

## 2. Dataset Overview
*   **Filename**: `helpdesk_tickets.csv`
*   **Dimensions**: 1,000,000 rows × 11 columns
*   **Target Variable**: `Priority`
*   **Priority Classes**: `Low`, `Medium`, `High`, and `Critical`.
*   **Class Distribution**:
    *   **Low**: 250,419 (25.04%)
    *   **Medium**: 250,158 (25.02%)
    *   **High**: 249,853 (24.99%)
    *   **Critical**: 249,570 (24.96%)
This project uses the **IT Helpdesk Tickets Synthetic Dataset**
available on Kaggle.

Due to GitHub's 100 MB file-size limit, the dataset is not included
directly in this repository.

Download the dataset from Kaggle and place:

helpdesk_tickets.csv

in the project root before running the notebook.
    
    The classes are perfectly balanced (~25% each), which is common in synthetic or pre-balanced databases.

---

## 3. Data Leakage & Exclusions Check
Before building the machine learning model, we analyzed the columns to prevent **target leakage** (using features that directly contain or reveal information about the target that wouldn't be available at the time of prediction).

The following columns were excluded:
1.  **`Ticket_ID`**: A simple numeric index; has no relationship with ticket priority.
2.  **`Date_Created`**: Temporal metadata not suitable as a direct categorical feature.
3.  **`Date_Resolved`**: Contains timestamps of when the ticket was closed. For unresolved tickets, this is missing (~30% missing values), indicating it is post-resolution data.
4.  **`Resolution_Time_Hrs`**: The total duration taken to resolve the ticket. This is post-resolution information. Including it would leak the fact that a ticket has already been processed, which is unavailable when a ticket is first submitted.
5.  **`Status`**: Represents whether a ticket is *Open, Pending, In Progress, On Hold,* or *Resolved*. This is post-creation state that changes over the ticket's lifecycle.
6.  **`Escalated`**: Boolean flag indicating if the ticket was escalated. Escalation is a decision made after the ticket is created and categorized, so it is post-creation info.
7.  **`Description`**: A templated text string: `"User reported {Subcategory}. Further investigation needed."` Since it contains a direct duplication of the `Subcategory` feature, we exclude it to focus strictly on structured categorical attributes, ensuring this remains a gradient boosting project on tabular data (distinct from the NLP TF-IDF workflow of Project #2).

### Selected Predictor Features:
We select features that are realistically available when a user first submits a ticket:
*   **`Category`**: Access, Hardware, Network, Security, Software.
*   **`Subcategory`**: Specific issue descriptions (493 unique values).
*   **`Assigned_Team`**: The initial support queue (Application Support, Desktop Support, Network Team, Security Team).

---

## 4. How XGBoost (Gradient Boosting) Works
XGBoost stands for **Extreme Gradient Boosting**. It is an optimized implementation of the gradient boosted decision trees algorithm.

### Conceptual Explanation: Boosting vs. Bagging
*   **Bagging (Random Forest)**: Trains many decision trees in parallel on bootstrap samples of the data. Their predictions are aggregated (e.g., via majority voting). The trees are independent.
*   **Boosting (XGBoost)**: Trains decision trees sequentially. Each subsequent tree focuses on correcting the errors (residuals) made by the cumulative ensemble of previous trees.

```
Tree 1 (Initial Fit)
      ↓
Calculates Errors (Residuals)
      ↓
Tree 2 (Trained on residuals to correct Tree 1)
      ↓
Calculates Remaining Errors
      ↓
Tree 3 (Trained on remaining residuals to correct Tree 2)
      ↓
...
      ↓
Final Combined Prediction
```

### Hyperparameters Explained:
*   `n_estimators` (100): The number of sequential trees to build.
*   `max_depth` (4): The maximum depth of each individual tree. Shallowed trees (weak learners) prevent overfitting.
*   `learning_rate` (0.1): Also called *eta*. It scales the contribution of each new tree. Smaller values slow learning down, requiring more estimators, but lead to better generalization.
*   `eval_metric` ("mlogloss"): Multiclass logarithmic loss used as the optimization objective function.

---

## 5. Random Forest vs. XGBoost Comparison

| Metric / Concept | Random Forest (BurnoutGuard - Project #1) | XGBoost (TicketIQ - Project #3) |
| :--- | :--- | :--- |
| **Ensemble Class** | Bagging (Bootstrap Aggregating) | Boosting |
| **Tree Construction**| Parallel and independent | Sequential (Tree $N$ depends on Tree $N-1$) |
| **Objective** | Reduce variance (avoids overfitting) | Reduce bias (improves underfitting) |
| **Learner Type** | Fully grown, complex decision trees | Shallow trees / Weak learners |
| **Update Mechanism** | Simple voting or average | Gradient descent optimization on loss function |

---

## 6. Model Training & Evaluation Results
The dataset was split using an **80/20 train-test split** stratified on the target variable.
*   **Training Records**: 800,000 rows
*   **Testing Records**: 200,000 rows

### Metrics:
*   **Accuracy**: 24.99%
*   **Weighted Precision**: 25.00%
*   **Weighted Recall**: 24.99%
*   **Weighted F1-score**: 0.2496

### Classification Report:
```text
              precision    recall  f1-score   support

    Critical       0.25      0.25      0.25     49914
        High       0.25      0.24      0.25     49971
         Low       0.25      0.28      0.26     50084
      Medium       0.25      0.23      0.24     50031

    accuracy                           0.25    200000
   macro avg       0.25      0.25      0.25    200000
weighted avg       0.25      0.25      0.25    200000
```

### Investigation of Suspiciously Baseline (~25%) Accuracy
In academic reviews, an accuracy of ~25% (on a 4-class problem) might look like a failed model. However, in this project, it represents a critical **academic defense**:
*   Statistical tests (cross-tabulation) demonstrate that features (`Category`, `Subcategory`, `Assigned_Team`) are **perfectly independent** of the target `Priority` column in the source CSV.
*   There is **no predictive signal** in these features. Any machine learning model (including Random Forest or XGBoost) will perform equivalent to random guessing (~25%).
*   We did **not** artificially include post-resolution fields (like `Resolution_Time_Hrs`) to raise accuracy, because doing so is a target leakage violation that would render the model useless in production.
*   This teaches a vital ML lesson: **Model architecture cannot overcome a lack of informative features**. The pipeline works correctly, and if real escalations patterns are recorded, the model will capture them.

---

## 7. Project Structure
```text
TicketIQ/
│
├── helpdesk_tickets.csv
├── README.md
├── requirements.txt
├── .gitignore
│
├── notebook/
│   ├── ticket_priority_prediction.ipynb
│   └── plots/
│       ├── priority_distribution.png
│       ├── category_vs_priority.png
│       ├── assigned_team_vs_priority.png
│       ├── resolution_time_vs_priority.png
│       ├── escalated_vs_priority.png
│       ├── confusion_matrix.png
│       └── feature_importance.png
│
├── model/
│   ├── ticketiq_xgboost_model.pkl
│   ├── encoders.pkl
│   ├── model_features.pkl
│   └── model_metrics.json
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── public/
    │   ├── model_metrics.json
    │   └── plots/ (contains copied plots)
    └── src/
        ├── App.jsx
        ├── App.css (empty)
        ├── index.css (design system)
        └── main.jsx
```

---

## 8. Installation & Execution

### Running the Python Notebook
1.  Install Python dependencies:
    ```bash
    pip install -r requirements.txt
    ```
2.  Open Jupyter Notebook:
    ```bash
    jupyter notebook
    ```
3.  Open and run all cells in `notebook/ticket_priority_prediction.ipynb`.

### Running the React Frontend
1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  Build for production (generates output in `frontend/dist/`):
    ```bash
    npm run build
    ```

---

## 9. Vercel Deployment
The React frontend is Vercel-ready:
*   **Build Command**: `npm run build`
*   **Output Directory**: `dist`
*   Deploy using the Vercel CLI or connect the repository to a Git integration.

---

## 10. Limitations & Future Improvements
1.  **Independent Labels**: The priority target in this database is statistically independent of categories, subcategories, and teams, capping accuracy at 25%.
2.  **Missing Operational Features**: Real priority models require operational cues like *affected user count, system critical level, VIP flag,* and *previous ticket history* to predict accurately.
3.  **Human Bias**: Helpdesk ticket labeling is subjective.

---

## 11. Viva Preparation (33 Questions & Answers)

### General ML Concepts
1.  **What problem does TicketIQ solve?**
    It automates the classification of IT support ticket priorities (Low, Medium, High, Critical) based on structured ticket properties at submission.
2.  **Is this supervised learning?**
    Yes. The model is trained on historical tickets that already have labeled priorities (ground-truth labels).
3.  **Why is it classification?**
    Because the target variable (`Priority`) consists of discrete categorical classes (Low, Medium, High, Critical), rather than a continuous numeric range.
4.  **What is multiclass classification?**
    It is a classification task where the target has three or more discrete classes. TicketIQ has 4 classes, making it multiclass (unlike JobShield, which was binary classification).
5.  **What are features?**
    The independent variables (predictors) used as input for the model. Here: `Category`, `Subcategory`, and `Assigned_Team`.
6.  **What is the target?**
    The dependent variable we are trying to predict. In our case, the `Priority` column.

### Data Preparation
7.  **Why handle missing values?**
    Machine learning algorithms (and libraries like scikit-learn) throw errors if they receive missing or NaN values. Imputing values prevents errors.
8.  **Why encode categorical variables?**
    Computers cannot perform mathematical operations or build splits directly on text strings like "Hardware". Text labels must be encoded into numbers.
9.  **What is LabelEncoder?**
    A preprocessing utility from scikit-learn that maps each unique string label to a unique integer (e.g., "Access" $\rightarrow 0$, "Hardware" $\rightarrow 1$).
10. **What is train-test split?**
    Dividing the dataset into a training subset (used to fit the model parameters) and an independent testing subset (used to evaluate generalization performance).
11. **Why use an 80/20 split?**
    It is an industry standard that provides enough data (80%) for the model to capture patterns, while reserving a representative holdout set (20%) to validate performance.
12. **What is stratification?**
    Ensuring that the train and test splits have the same class proportions as the full dataset. This prevents representative class imbalances, especially in small or skewed datasets.

### XGBoost & Gradient Boosting
13. **What is XGBoost?**
    An optimized distributed gradient boosting library. It stands for Extreme Gradient Boosting and uses sequential decision trees.
14. **What does XGBoost stand for?**
    Extreme Gradient Boosting.
15. **What is Gradient Boosting?**
    An ensemble method that builds decision trees sequentially. Each new tree fits on the gradients of the loss function (the errors/residuals) of the existing ensemble to minimize total loss.
16. **What is a Decision Tree?**
    A flowchart-like tree structure where internal nodes represent feature tests, branches represent test outcomes, and leaf nodes represent target class decisions.
17. **How does boosting work?**
    It starts with a simple base model, calculates prediction errors, and iteratively trains subsequent models to correct those errors, combining them with a learning rate.
18. **Random Forest vs. XGBoost?**
    Random Forest uses Bagging (independent trees in parallel; votes are averaged). XGBoost uses Boosting (sequential trees; each tree corrects the errors of the last).
19. **Bagging vs. Boosting?**
    Bagging reduces variance by averaging independent fits. Boosting reduces bias by sequentially correcting residuals.
20. **What is n_estimators?**
    The total number of decision trees built sequentially in the boosting ensemble.
21. **What is max_depth?**
    The maximum height allowed for each tree. Low depth (e.g. 4) limits individual tree complexity, keeping them as weak learners.
22. **What is learning_rate?**
    A scaling factor (between 0 and 1) that shrinks the step size of each sequence update, preventing the model from fitting too fast and overfitting.

### Evaluation Metrics
23. **What is accuracy?**
    The ratio of correct predictions to total predictions: $\text{Accuracy} = \frac{\text{Correct Predictions}}{\text{Total Predictions}}$.
24. **What is precision?**
    The ratio of true positive predictions to total predicted positives. It answers: *Of all tickets predicted as High, how many were actually High?*
25. **What is recall?**
    The ratio of true positive predictions to all actual positive cases. It answers: *Of all actual High tickets, how many did the model find?*
26. **What is F1-score?**
    The harmonic mean of precision and recall: $F1 = 2 \times \frac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}}$.
27. **Why use weighted F1 for multiclass classification?**
    It calculates the F1-score for each class and averages them, weighting each class score by its support (the number of true instances in that class) to reflect overall dataset class distribution.
28. **What is a confusion matrix?**
    A tabular layout showing actual classes (rows) versus predicted classes (columns), highlighting exactly where correct classifications (diagonal) and misclassifications (off-diagonal) occurred.
29. **What is feature importance?**
    A metric showing the relative contribution or frequency of feature splits in the boosting trees, indicating which features the model relied on most.

### Target Leakage & Project Integrity
30. **What is target leakage?**
    When information that would not be available at prediction time is included in the features during model training, leading to unrealistically high validation scores but poor production performance.
31. **Why can 100% accuracy be suspicious?**
    Because it often signals target leakage, duplicate records, or simple deterministic rules in the dataset rather than genuine learning.
32. **What are TicketIQ's limitations?**
    The dataset priority label is statistically independent of the inputs, resulting in a baseline 25% accuracy. It also lacks operational context features.
33. **How could TicketIQ be improved?**
    By collecting and utilizing predictive attributes such as *users affected, server downtime status, keywords in description, VIP customer flags,* and *service type logs*.
