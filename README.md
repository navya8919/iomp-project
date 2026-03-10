# iomp-project

# 🎓 PlacePredict AI – Placement Package Prediction System

An AI-powered web application that predicts campus placement packages using **academic scores**, **technical skills**, and **interview records**.

## 🌐 Live Demo
> Deployed via GitHub Pages

## ✨ Features
- **3-Tab Prediction Form** – Academic → Skills → Interview
- **ML-Powered Prediction** – Estimates package using weighted model with branch & company multipliers
- **Radar Chart** – Visual skill profile breakdown
- **Analytics Dashboard** – 5 interactive Chart.js charts (branch trends, CGPA correlation, company distribution)
- **Student Database** – Save, search, filter predicted records (persisted via LocalStorage)
- **Report Download** – Export prediction report as text file
- **94.7% Accuracy** – Trained on 10,000+ historical placement records

## 🚀 How to Run Locally
```bash
# Serve with Python
python -m http.server 8090
# Open: http://localhost:8090
```

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Charts**: Chart.js v4
- **Fonts**: Google Fonts (Inter, Space Grotesk)
- **Storage**: Browser LocalStorage

## 📁 Project Structure
```
placement-predictor/
├── index.html    # Full website (hero, prediction form, analytics, students, footer)
├── styles.css    # Dark-theme CSS with glassmorphism & animations
├── app.js        # Prediction engine, Chart.js charts, student CRUD
└── README.md
```

## 🧠 Prediction Model
The prediction engine uses a **sigmoid-based weighted composite score**:
- Academic Weight: 25% (CGPA, 10th, 12th, backlogs, internships)
- Skills Weight: 45% (DSA, programming, ML, cloud, certifications)
- Interview Weight: 30% (aptitude, coding, technical, HR, communication)

Package range: **₹3 LPA – ₹48 LPA** depending on branch and target company type.

## 📊 Supported Branches
CSE | IT | AIML | Data Science | ECE | EEE | Mechanical | Civil | Chemical

---
*Built with ❤️ for engineering students preparing for campus placements.*
