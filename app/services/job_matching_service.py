
import json

from app.services.llm_service import generate_response
from app.prompts.job_matching import build_job_matching_prompt


def match_jobs(resume_text, job_descriptions):
    """
    Compare one resume against multiple job descriptions using Gemini.
    """

    if not resume_text.strip():
        raise ValueError("Resume content cannot be empty.")

    if not job_descriptions:
        raise ValueError("Please provide at least one job description.")

    prompt = build_job_matching_prompt(
        resume_text,
        job_descriptions
    )

    response = generate_response(prompt)

    cleaned_response = response.strip()

    # Remove Markdown code fences if Gemini includes them
    if cleaned_response.startswith("```"):
        cleaned_response = cleaned_response.split("\n", 1)[1]
        cleaned_response = cleaned_response.rsplit("```", 1)[0]

    try:
        result = json.loads(cleaned_response.strip())
    except json.JSONDecodeError as error:
        raise ValueError(
            "Gemini returned an invalid JSON response."
        ) from error

    if not isinstance(result, dict):
        raise ValueError("Invalid job matching response.")

    results = result.get("results")

    if not isinstance(results, list):
        raise ValueError("Job matching results are missing.")

    for job in results:
        if not isinstance(job, dict):
            raise ValueError("Invalid job result format.")

        score = job.get("match_score")

        if (
            isinstance(score, bool)
            or not isinstance(score, (int, float))
            or not 0 <= score <= 100
        ):
            raise ValueError("Invalid job match score.")

    if len(results) != len(job_descriptions):
        raise ValueError(
            "Gemini did not return a result for every job."
        )

    # Sort jobs from highest to lowest match
    results.sort(
        key=lambda job: job["match_score"],
        reverse=True
    )

    return results
