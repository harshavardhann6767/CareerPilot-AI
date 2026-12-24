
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
from app.services.interview_prep_service import generate_interview_prep


interview_prep_bp = Blueprint(
    "interview_prep",
    __name__
)


# Display Interview Preparation page
@interview_prep_bp.route("/interview", methods=["GET"])
def interview_page():
    return render_template("interview_prep.html")


# Generate personalized interview preparation
@interview_prep_bp.route("/api/interview/generate", methods=["POST"])
def generate_interview():

    if "resume" not in request.files:
        return jsonify({
            "error": "Please upload your resume."
        }), 400

    file = request.files["resume"]

    if not file.filename:
        return jsonify({
            "error": "No file selected."
        }), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({
            "error": "Only PDF files are allowed."
        }), 400

    job_role = request.form.get("job_role", "").strip()
    job_description = request.form.get("job_description", "").strip()

    if not job_role:
        return jsonify({
            "error": "Please enter your target job role."
        }), 400

    if len(job_role) > 200:
        return jsonify({
            "error": "Job role is too long."
        }), 400

    if len(job_description) > 15000:
        return jsonify({
            "error": "Job description is too long."
        }), 400

    upload_path = None

    try:
        filename = f"{uuid.uuid4().hex}.pdf"

        upload_folder = current_app.config["UPLOAD_FOLDER"]
        os.makedirs(upload_folder, exist_ok=True)

        upload_path = os.path.join(upload_folder, filename)
        file.save(upload_path)

        resume_text = extract_resume_text(upload_path)

        if len(resume_text) > 20000:
            return jsonify({
                "error": "Resume text is too long to analyze."
            }), 400

        result = generate_interview_prep(
            resume_text,
            job_role,
            job_description
        )

        return jsonify({
            "success": True,
            "interview_prep": result
        }), 200

    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    except Exception:
        current_app.logger.exception(
            "Interview preparation failed."
        )

        return jsonify({
            "error": "Unable to generate interview preparation. Please try again."
        }), 500

    finally:
        if upload_path and os.path.exists(upload_path):
            os.remove(upload_path)
