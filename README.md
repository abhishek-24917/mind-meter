# Mind Meter
### Student Social Media and Mental Health Analysis

Mind Meter is a machine learning project that explores the relationship between social media usage patterns and student mental health.

The project includes a FastAPI backend, a web frontend, a Jupyter notebook for analysis, a student dataset, and a saved machine learning model.

## Features

- Data preprocessing and preparation
- Exploratory data analysis in Jupyter Notebook
- Machine learning model integration
- Prediction API built with FastAPI
- Web interface built with HTML, CSS, and JavaScript

## 📸 Screenshots

### Mind Meter Homepage

![Mind Meter Homepage](mind-meter-homepage.png)

### Prediction Results

![Mind Meter Prediction](mind-meter-prediction.png)


## Technologies Used

- Python
- Pandas
- NumPy
- Scikit-learn
- Joblib
- FastAPI
- Uvicorn
- Pydantic
- Jupyter Notebook
- HTML, CSS, and JavaScript
- Render (backend hosting)
- GitHub Pages (frontend hosting)

## Project Structure

```text
mind-meter/
├── index.html
├── style.css
├── script.js
├── main.py
├── requirements.txt
├── MHSP.ipynb
├── Mental_Health_Model.pkl
├── Student Social Media And Mental Health Impact.csv
├── README.md
└── .gitignore
```

## Dataset

The project uses `Student Social Media And Mental Health Impact.csv`.

The dataset includes student information and usage-related features such as age, gender, country, academic level, most-used platform, purpose of use, average daily usage hours, daily unlocks, study hours, physical activity hours, sleep hours, and stress level.

## Machine Learning Model

The trained model is saved as `Mental_Health_Model.pkl` and loaded by the backend using Joblib.

The API accepts student information and returns a predicted mental health score.

## Installation and Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/abhishek-24917/mind-meter.git
cd mind-meter
```

### 2. Create and activate a virtual environment (recommended)

Windows:

```bash
python -m venv .venv
.venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the backend API

```bash
uvicorn main:app --reload
```

The API will be available locally at `http://127.0.0.1:8000`.

FastAPI interactive API documentation is available at `http://127.0.0.1:8000/docs`.

## Deployment

**Backend API (Render):**

https://mind-meter-api.onrender.com

**Frontend (GitHub Pages):**

https://abhishek-24917.github.io/mind-meter/

## Disclaimer

Mind Meter is an educational machine learning project.
Its predictions are not medical diagnoses or a substitute
for professional mental health advice.

## Author

**Abhishek Jha**

---

*Mind Meter — Exploring the relationship between social media habits and student mental health.*
