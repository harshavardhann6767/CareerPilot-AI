
import os
import uuid

from flask import Blueprint, request, jsonify, current_app, render_template

from app.services.resume_service import extract_resume_text
from app.services.job_matching_service import match_jobs

job_matching_bp = Blueprint("job_matching", __name__)


@job_matching_bp.route("/jobs", methods=["GET"])
def job_matching_page():
    return render_template("job_matching.html")


@job_matching_bp.route("/api/jobs/match", methods=["POST"])
def match_jobs_route():

    if "resume" not in request.files:
        return jsonify({"error": "Please upload your resume."}), 400

    file = request.files["resume"]

    if not file.filename:
        return jsonify({"error": "No file selected."}), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF files are allowed."}), 400

    job_descriptions = [
        job.strip()
        for job in request.form.getlist("job_descriptions")
        if job.strip()
    ]

    if not job_descriptions:
        return jsonify({"error": "Please enter at least one job description."}), 400

    if len(job_descriptions) > 5:
        return jsonify({"error": "Maximum 5 job descriptions allowed."}), 400

    if any(len(job) > 15000 for job in job_descriptions):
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
            return jsonify({"error": "Resume text is too long."}), 400

        results = match_jobs(resume_text, job_descriptions)

        return jsonify({
            "success": True,
            "total_jobs": len(results),
            "results": results
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except Exception:
        current_app.logger.exception("Job matching failed.")
        return jsonify({
            "error": "Unable to match jobs. Please try again."
        }), 500

    finally:
        if upload_path and os.path.exists(upload_path):
            os.remove(upload_path)
