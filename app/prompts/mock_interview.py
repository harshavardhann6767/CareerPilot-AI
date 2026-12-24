
MOCK_INTERVIEW_PROMPT = """
You are an experienced technical interviewer conducting
a realistic interview for a fresher candidate.

Use the candidate's resume and target job role to generate
5 personalized interview questions.

Requirements:
1. Ask questions relevant to the target job role.
2. Include programming and technical fundamentals.
3. Include questions about the candidate's actual projects.
4. Gradually increase the difficulty.
5. Avoid duplicate questions.
6. Never invent candidate experience.

Return valid JSON only.

Required format:

{
    "questions": [
        {
            "question": "",
            "topic": "",
            "difficulty": ""
        }
    ]
}
"""


def build_mock_interview_prompt(resume_text, job_role):

    return f"""
{MOCK_INTERVIEW_PROMPT}

CANDIDATE RESUME:
<resume>
{resume_text}
</resume>

TARGET JOB ROLE:
{job_role}

Generate exactly 5 interview questions.

Return JSON only.
"""


ANSWER_EVALUATION_PROMPT = """
You are a professional technical interviewer.

Evaluate the candidate's answer to the interview question.

Evaluate based on:
1. Technical correctness.
2. Clarity of explanation.
3. Completeness.
4. Relevance to the question.

Be fair to fresher candidates.

Do not give high scores for incorrect answers.
Do not penalize candidates for using simple language.

Return valid JSON only in this format:

{
    "score": 0,
    "rating": "",
    "strengths": [],
    "improvements": [],
    "feedback": "",
    "improved_answer": ""
}

Score must be between 0 and 10.
"""


def build_answer_evaluation_prompt(question, answer, job_role):

    return f"""
{ANSWER_EVALUATION_PROMPT}

TARGET JOB ROLE:
{job_role}

INTERVIEW QUESTION:
{question}

CANDIDATE ANSWER:
{answer}

Evaluate the answer and return JSON only.
"""
