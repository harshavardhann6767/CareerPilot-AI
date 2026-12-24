
import json

from app.services.llm_service import generate_response

from app.prompts.mock_interview import (
    build_mock_interview_prompt,
    build_answer_evaluation_prompt
)


def parse_gemini_json(response):
    """Convert Gemini's JSON response into a Python dictionary."""

    cleaned_response = response.strip()

    if cleaned_response.startswith("```"):
        cleaned_response = cleaned_response.split("\n", 1)[1]
        cleaned_response = cleaned_response.rsplit("```", 1)[0]

    try:
        result = json.loads(cleaned_response.strip())
    except json.JSONDecodeError as error:
        raise ValueError("Gemini returned an invalid JSON response.") from error

    if not isinstance(result, dict):
        raise ValueError("Invalid response format.")

    return result


def generate_mock_questions(resume_text, job_role):
    """Generate personalized mock interview questions."""

    if not resume_text.strip():
        raise ValueError("Resume content cannot be empty.")

    if not job_role.strip():
        raise ValueError("Please enter a target job role.")

    prompt = build_mock_interview_prompt(
        resume_text,
        job_role
    )

    response = generate_response(prompt)
    result = parse_gemini_json(response)

    questions = result.get("questions")

    if not isinstance(questions, list) or len(questions) != 5:
        raise ValueError("Unable to generate the required 5 questions.")

    for question in questions:
        if not isinstance(question, dict):
            raise ValueError("Invalid interview question format.")

        if not all(question.get(field) for field in (
            "question", "topic", "difficulty"
        )):
            raise ValueError("An interview question is incomplete.")

    return questions


def evaluate_mock_answer(question, answer, job_role):
    """Evaluate one candidate answer using Gemini."""

    if not question.strip() or not answer.strip():
        raise ValueError("Question and answer cannot be empty.")

    prompt = build_answer_evaluation_prompt(
        question,
        answer,
        job_role
    )

    response = generate_response(prompt)
    result = parse_gemini_json(response)

    score = result.get("score")

    if (
        isinstance(score, bool)
        or not isinstance(score, (int, float))
        or not 0 <= score <= 10
    ):
        raise ValueError("Gemini returned an invalid evaluation score.")

    required_fields = [
        "rating",
        "strengths",
        "improvements",
        "feedback",
        "improved_answer"
    ]

    for field in required_fields:
        if field not in result:
            raise ValueError(f"Missing evaluation field: {field}")

    if not isinstance(result["strengths"], list):
        raise ValueError("Invalid strengths format.")

    if not isinstance(result["improvements"], list):
        raise ValueError("Invalid improvements format.")

    return result
