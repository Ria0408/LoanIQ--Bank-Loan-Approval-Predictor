# LoanIQ--Bank-Loan-Approval-Predictor
LoanIQ is a web-based GUI for a machine learning model trained on real loan application data. It takes 11 applicant features — including credit history, income, loan amount, education, and property area — and instantly predicts whether a loan will be approved or rejected, along with a confidence score and the key factors driving the decision.
Tech Stack


Vanilla HTML, CSS, JavaScript
Zero dependencies, zero backend
Prediction model: rule-based approximation of Random Forest (82.9% accuracy on loan_data.csv)

Features


All 11 features from the original dataset
Confidence score with animated progress bar
Key factor tags (positive/negative)
Fully responsive (mobile-friendly)
Dark theme

Model Notes

The in-browser model uses a weighted scoring function calibrated to the Random Forest's feature importance order:


Credit History (strongest predictor)
Applicant + Co-applicant Income
EMI-to-income ratio
Property Area
Education, Marital Status, Dependents


Original RF Accuracy: 82.93% | F1 (Approved): 0.88
