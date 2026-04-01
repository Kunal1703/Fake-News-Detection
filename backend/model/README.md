# model/

This directory holds the three serialised artefacts produced by **notebook 04_model_training.ipynb**.

| File | Description |
|---|---|
| `trained_model.pkl` | Best-performing scikit-learn classifier (Logistic Regression or Random Forest) |
| `vectorizer.pkl` | Fitted `TfidfVectorizer` (50k features, unigrams + bigrams) |
| `label_encoder.pkl` | `LabelEncoder` mapping `{FAKE, REAL}` ↔ `{0, 1}` |

## How to generate

```bash
# 1. Install dependencies
cd backend && pip install -r requirements.txt

# 2. Run EDA → Preprocessing → Feature Engineering → Training notebooks in order
jupyter notebook ../notebooks/01_EDA.ipynb
jupyter notebook ../notebooks/02_preprocessing.ipynb
jupyter notebook ../notebooks/03_feature_engineering.ipynb
jupyter notebook ../notebooks/04_model_training.ipynb
```

After notebook 04 completes, all three `.pkl` files will appear in this directory.

> **Note:** `.pkl` files are excluded from version control (see `.gitignore`).  
> For team sharing, store them in S3 / GCS and download via `dvc pull`.
