import pymupdf
import json

from app.services.llm_service import generate_response
from app.prompts.resume_analysis import build_resume_prompt


def extract_resume_text(pdf_path):

    """
    Extract text from an uploaded PDF resume.
    """

    document = pymupdf.open(pdf_path)

    extracted_text = []

    try:

        for page in document:

            page_text = page.get_text()

            if page_text.strip():
                extracted_text.append(page_text)

    finally:
        document.close()

    full_text = "\n".join(extracted_text).strip()

    if not full_text:
        raise ValueError(
            "No readable text found in this PDF. "
            "Scanned resumes may require OCR."
        )

    return full_text


def analyze_resume(resume_text, job_description):

    """
    Analyze resume content against a job description
    using Gemini.
    """

    prompt = build_resume_prompt(
        resume_text,
        job_description
    )

    response = generate_response(prompt)

    cleaned_response = response.strip()

    if cleaned_response.startswith("```"):

        cleaned_response = cleaned_response.split(
            "\n", 1
        )[1]

        cleaned_response = cleaned_response.rsplit(
            "```", 1
        )[0]

    try:

        analysis = json.loads(cleaned_response.strip())

    except json.JSONDecodeError as error:

        raise ValueError(
            "Gemini returned an invalid JSON response."
        ) from error

    if not isinstance(analysis, dict):
        raise ValueError("Invalid analysis format.")

    score = analysis.get("match_score")

    if (
        isinstance(score, bool)
        or not isinstance(score, (int, float))
        or not 0 <= score <= 100
    ):
        raise ValueError("Gemini returned an invalid match score.")

    return analysis
