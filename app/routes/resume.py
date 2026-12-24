
import os
import uuid

from flask import (
    Blueprint,
    request,
    jsonify,
    current_app,
    render_template
)

from app.services.resume_service import (
    extract_resume_text,
    analyze_resume
)

resume_bp = Blueprint("resume", __name__)


# Display Resume Analyzer page
@resume_bp.route("/resume", methods=["GET"])
def resume_page():
    return render_template("resume.html")


# Analyze uploaded resume
@resume_bp.route("/api/resume/analyze", methods=["POST"])
def analyze():

    if "resume" not in request.files:
        return jsonify({"error": "Please upload your resume."}), 400

    file = request.files["resume"]

    if not file.filename:
        return jsonify({"error": "No file selected."}), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF files are allowed."}), 400

    job_description = request.form.get("job_description", "").strip()

    if not job_description:
        return jsonify({"error": "Please enter a job description."}), 400

    if len(job_description) > 15000:
        return jsonify({"error": "Job description is too long."}), 400

    upload_path = None

    try:
        filename = f"{uuid.uuid4().hex}.pdf"
        upload_folder = current_app.config["UPLOAD_FOLDER"]

        os.makedirs(upload_folder, exist_ok=True)

        upload_path = os.path.join(upload_folder, filename)
        file.save(upload_path)

        resume_text = extract_resume_text(upload_path)

        if len(resume_text) > 20000:
            return jsonify({"error": "Resume text is too long to analyze."}), 400

        result = analyze_resume(resume_text, job_description)

        return jsonify({
            "success": True,
            "analysis": result
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        current_app.logger.exception("Resume analysis failed.")
        return jsonify({
            "error": "Resume analysis failed. Please try again."
        }), 500

    finally:
        if upload_path and os.path.exists(upload_path):
            os.remove(upload_path)
