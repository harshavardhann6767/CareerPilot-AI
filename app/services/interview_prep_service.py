
import json

from app.services.llm_service import generate_response
from app.prompts.interview_prep import build_interview_prompt


def generate_interview_prep(resume_text, job_role, job_description=""):
    """
    Generate personalized interview preparation using Gemini.
    """

    if not resume_text.strip():
        raise ValueError("Resume content cannot be empty.")

    if not job_role.strip():
        raise ValueError("Please enter your target job role.")

    prompt = build_interview_prompt(
        resume_text,
        job_role,
        job_description
    )

    response = generate_response(prompt)
    cleaned_response = response.strip()

    # Remove Markdown code fences if present
    if cleaned_response.startswith("```"):
        cleaned_response = cleaned_response.split("\n", 1)[1]
        cleaned_response = cleaned_response.rsplit("```", 1)[0]

    try:
        result = json.loads(cleaned_response.strip())
    except json.JSONDecodeError as error:
        raise ValueError(
            "Gemini returned an invalid interview preparation response."
        ) from error

    if not isinstance(result, dict):
        raise ValueError("Invalid interview preparation format.")

    required_sections = [
        "technical_questions",
        "project_questions",
        "hr_questions",
        "interview_tips"
    ]

    for section in required_sections:
        if not isinstance(result.get(section), list):
            raise ValueError(
                f"Invalid or missing section: {section}"
            )

    return result
