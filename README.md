# 🚀 CareerPilot AI – Intelligent Career Development Platform

An AI-powered career development platform built using **Python, Flask, and Google Gemini API** to help students and job seekers prepare for placements, improve their resumes, discover suitable job opportunities, and practice technical interviews.

CareerPilot AI brings multiple career preparation tools together in one platform, providing personalized AI-driven assistance throughout the job preparation journey.

---

## 🌟 Key Features

### 1. 🤖 AI Career Assistant
- Interactive AI-powered career guidance chatbot.
- Answers career-related questions.
- Provides guidance on technical skills, placements, and professional development.

### 2. 📄 AI Resume Analyzer
- Upload resumes in PDF format.
- Extracts resume content automatically.
- Analyzes technical skills, soft skills, projects, and experience.
- Identifies matched and missing skills based on a job description.
- Generates an estimated resume match score.
- Provides personalized improvement suggestions.

### 3. 🎯 AI Job Matching
- Compare a resume against multiple job descriptions.
- Supports up to five job descriptions in one analysis.
- Identifies matched and missing skills.
- Calculates estimated job compatibility scores.
- Ranks job opportunities based on their relevance.
- Provides recommendations for improving job suitability.

### 4. 💼 AI Interview Preparation
- Generates interview questions based on the uploaded resume and target role.
- Technical interview questions.
- Project-related questions.
- HR interview questions.
- Suggested answers and preparation tips.

### 5. 🎤 Interactive AI Mock Interview
- Generates five personalized interview questions.
- Conducts an interactive interview one question at a time.
- Evaluates submitted answers using Google Gemini.
- Provides scores, strengths, and areas for improvement.
- Suggests improved answers.
- Generates an overall performance summary.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Backend | Flask |
| Frontend | HTML, CSS, JavaScript |
| AI Integration | Google Gemini API |
| PDF Processing | PyMuPDF |
| Environment Management | Python Virtual Environment |
| Configuration | python-dotenv |
| Machine Learning / NLP Libraries | Scikit-learn, Sentence Transformers |
| Data Processing | NumPy, Pandas |
| Vector Database | ChromaDB |

---

## 🏗️ Project Architecture

The application follows a modular Flask architecture that separates routing, business logic, AI prompts, and frontend components.

```text
CareerPilot-AI/
│
├── app/
│   ├── routes/          # Flask application routes
│   ├── services/        # Business logic and AI services
│   ├── prompts/         # Gemini prompt templates
│   ├── templates/       # HTML pages
│   ├── static/
│   │   ├── css/         # Stylesheets
│   │   └── js/          # Frontend JavaScript
│   └── utils/           # Utility functions
│
├── uploads/             # Temporary resume uploads
├── database/            # Database directory
├── tests/               # Test directory
├── docs/                # Documentation
│
├── config.py            # Application configuration
├── run.py               # Application entry point
├── requirements.txt     # Python dependencies
├── .env.example         # Environment variable template
├── .gitignore
└── README.md
```

### Application Workflow

1. The user interacts with the web application.
2. Flask receives and validates user requests.
3. The appropriate service processes the input.
4. AI prompt templates provide structured instructions to Google Gemini.
5. Gemini generates the requested analysis or response.
6. Flask returns the results to the frontend.
7. JavaScript dynamically displays the results.

---

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.10 or above
- Git
- Google Gemini API key

### Step 1: Clone the repository

```bash
git clone https://github.com/Aishika22/CareerPilot-AI.git
```

### Step 2: Navigate to the project directory

```bash
cd CareerPilot-AI
```

### Step 3: Create a virtual environment

```bash
python -m venv venv
```

### Step 4: Activate the virtual environment

**Windows PowerShell:**

```powershell
.\venv\Scripts\Activate.ps1
```

**Windows Command Prompt:**

```cmd
venv\Scripts\activate
```

### Step 5: Install dependencies

```bash
pip install -r requirements.txt
```

### Step 6: Configure environment variables

Create a `.env` file in the project root directory.

Add the following configuration:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_supported_gemini_model
SECRET_KEY=your_secret_key
```

Replace the placeholder values with your own configuration.

**Important:** Never upload your `.env` file or expose your API key on GitHub.

### Step 7: Run the application

```bash
python run.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

---

## 🔐 Security Considerations

- API credentials are stored in environment variables.
- The `.env` file is excluded from Git tracking.
- Resume uploads are restricted to PDF files.
- File size is limited to 5 MB.
- Temporary uploaded resumes are deleted after processing.

---

## 🚧 Future Enhancements

- User authentication and personalized dashboards.
- Persistent database integration for user profiles and interview history.
- Resume version management.
- Advanced semantic job matching.
- Job portal integration.
- Downloadable interview performance reports.
- Cloud deployment and production configuration.

---

## 🎯 Project Objective

The primary objective of CareerPilot AI is to simplify career preparation by combining resume analysis, job matching, interview preparation, and AI-based career guidance into a single platform.

The project also provides an opportunity to explore practical applications of Generative AI, backend development, API integration, prompt engineering, and full-stack web development.

---


---

⭐ If you find this project interesting, consider giving the repository a star!
