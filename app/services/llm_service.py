
from google import genai

from flask import current_app


def get_gemini_client():

    api_key = current_app.config.get("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("Gemini API key is missing.")

    return genai.Client(api_key=api_key)


def generate_response(prompt):

    client = get_gemini_client()

    model = current_app.config["GEMINI_MODEL"]

    response = client.models.generate_content(
        model=model,
        contents=prompt
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return response.text
