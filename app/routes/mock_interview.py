
import os
import uuid

from flask import (
    Blueprint,
    request,
    jsonify,
    current_app,
    render_template
)

from app.services.resume_service import extract_resume_text
from app.services.mock_interview_service import (
    generate_mock_questions,
    evaluate_mock_answer
)


mock_interview_bp = Blueprint("mock_interview", __name__)


@mock_interview_bp.route("/mock-interview", methods=["GET"])
def mock_interview_page():
    return render_template("mock_interview.html")


@mock_interview_bp.route("/api/mock-interview/start", methods=["POST"])
def start_mock_interview():

    if "resume" not in request.files:
        return jsonify({"error": "Please upload your resume."}), 400

    file = request.files["resume"]

    if not file.filename:
        return jsonify({"error": "No file selected."}), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF files are allowed."}), 400

    job_role = request.form.get("job_role", "").strip()

    if not job_role:
        return jsonify({"error": "Please enter your target job role."}), 400

    if len(job_role) > 200:
        return jsonify({"error": "Job role is too long."}), 400

    upload_path = None

    try:
        filename = f"{uuid.uuid4().hex}.pdf"
        upload_folder = current_app.config["UPLOAD_FOLDER"]
        os.makedirs(upload_folder, exist_ok=True)

        upload_path = os.path.join(upload_folder, filename)
        file.save(upload_path)

        resume_text = extract_resume_text(upload_path)

        if len(resume_text) > 20000:
            return jsonify({"error": "Resume text is too long."}), 400

        questions = generate_mock_questions(resume_text, job_role)

        return jsonify({
            "success": True,
            "job_role": job_role,
            "questions": questions
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        current_app.logger.exception("Mock interview generation failed.")
        return jsonify({"error": "Unable to start mock interview."}), 500

    finally:
        if upload_path and os.path.exists(upload_path):
            os.remove(upload_path)


@mock_interview_bp.route("/api/mock-interview/evaluate", methods=["POST"])
def evaluate_answer():

    data = request.get_json(silent=True) or {}

    question = data.get("question", "").strip()
    answer = data.get("answer", "").strip()
    job_role = data.get("job_role", "").strip()

    if not question or not answer or not job_role:
        return jsonify({
            "error": "Question, answer and job role are required."
        }), 400

    if len(question) > 2000 or len(answer) > 5000:
        return jsonify({
            "error": "Question or answer is too long."
        }), 400

    try:
        evaluation = evaluate_mock_answer(
            question,
            answer,
            job_role
        )

        return jsonify({
            "success": True,
            "evaluation": evaluation
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        current_app.logger.exception("Answer evaluation failed.")
        return jsonify({
            "error": "Unable to evaluate your answer. Please try again."
        }), 500
