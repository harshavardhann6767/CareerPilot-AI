
from flask import Blueprint, request, jsonify, current_app

from app.services.llm_service import generate_response
from app.prompts.career_assistant import build_career_prompt

chat_bp = Blueprint("chat", __name__, url_prefix="/api")


@chat_bp.route("/chat", methods=["POST"])
def chat():

    data = request.get_json(silent=True) or {}

    question = data.get("question", "").strip()

    if not question:
        return jsonify({
            "error": "Please enter a question."
        }), 400

    if len(question) > 4000:
        return jsonify({
            "error": "Question must be under 4000 characters."
        }), 400

    try:

        prompt = build_career_prompt(question)

        answer = generate_response(prompt)

        return jsonify({
            "success": True,
            "question": question,
            "answer": answer
        })

    except ValueError as error:

        return jsonify({
            "error": str(error)
        }), 503

    except Exception:

        current_app.logger.exception("Gemini API request failed.")

        return jsonify({
            "error": "Unable to generate a response. Please try again."
        }), 502
