
from flask import Flask
from config import Config


def create_app():
    app = Flask(__name__)

    app.config.from_object(Config)

    # Import application routes
    from app.routes.home import home_bp
    from app.routes.chat import chat_bp
    from app.routes.resume import resume_bp
    from app.routes.job_matching import job_matching_bp
    from app.routes.interview_prep import interview_prep_bp
    from app.routes.mock_interview import mock_interview_bp

    # Register application blueprints
    app.register_blueprint(home_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(resume_bp)
    app.register_blueprint(job_matching_bp)
    app.register_blueprint(interview_prep_bp)
    app.register_blueprint(mock_interview_bp)

    return app
