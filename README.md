# Mind Meter
### Student Social Media and Mental Health Analysis

Mind Meter is a machine learning project that explores the relationship between social media usage patterns and student mental health.

The project includes a Python backend, a web-based frontend, a Jupyter notebook for analysis, a dataset, and a saved machine learning model.

## Features

- Data preprocessing and preparation
- Exploratory data analysis
- Machine learning model integration
- Web interface built with HTML, CSS, and JavaScript
- Backend API for connecting the frontend to the model

## Technologies

- Python
- Pandas
- NumPy
- Scikit-learn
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

> The structure above reflects the files visible in the project screenshot. Local environment folders and Python cache files are intentionally excluded.

## Dataset

The project uses `Student Social Media And Mental Health Impact.csv`.

The visible dataset columns include student details and usage-related information such as age, gender, country, academic level, most-used platform, purpose of use, daily usage hours, daily unlocks, study hours, and physical activity hours.

## Machine Learning Model

The saved model file is:

`Mental_Health_Model.pkl`

The backend uses this file as part of the project's machine learning workflow. Keep it in the repository if `main.py` loads it at runtime.

## Running Locally

1. Clone or download this repository using GitHub's **Code** button.
2. Open a terminal in the project folder.
3. Install the dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Start the backend using the command configured for `main.py`.

The exact start command depends on how the application is configured.

## Deployment

**Backend API (Render):**

https://mind-meter-api.onrender.com

**Frontend:** Deployed with GitHub Pages. Add the published GitHub Pages URL here once confirmed.

## Author

**Abhishek Jha**

---

*Mind Meter — Exploring the relationship between social media habits and student mental health.*
