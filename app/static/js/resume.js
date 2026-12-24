
const resumeForm = document.getElementById("resumeForm");
const resumeFile = document.getElementById("resumeFile");
const jobDescription = document.getElementById("jobDescription");
const analyzeButton = document.getElementById("analyzeButton");
const analysisStatus = document.getElementById("analysisStatus");
const analysisResults = document.getElementById("analysisResults");
const resultsContent = document.getElementById("resultsContent");

resumeForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const file = resumeFile.files[0];
    const job = jobDescription.value.trim();

    if (!file) {
        analysisStatus.textContent = "Please select your resume PDF.";
        return;
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
        analysisStatus.textContent = "Only PDF files are allowed.";
        return;
    }

    if (!job) {
        analysisStatus.textContent = "Please enter a job description.";
        return;
    }

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("job_description", job);

    try {
        analyzeButton.disabled = true;
        analyzeButton.textContent = "Analyzing...";
        analysisStatus.textContent =
            "CareerPilot AI is analyzing your resume...";

        analysisResults.hidden = true;

        const response = await fetch("/api/resume/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Resume analysis failed.");
        }

        displayResults(data.analysis);

        analysisStatus.textContent =
            "Resume analysis completed successfully!";

    } catch (error) {
        analysisStatus.textContent = error.message;

    } finally {
        analyzeButton.disabled = false;
        analyzeButton.textContent = "Analyze Resume";
    }
});


// Main results display
function displayResults(analysis) {
    resultsContent.replaceChildren();

    const score = Number(analysis.match_score);

    if (!Number.isFinite(score) || score < 0 || score > 100) {
        analysisStatus.textContent = "Invalid match score received.";
        return;
    }

    // Match score card
    const scoreCard = document.createElement("div");
    scoreCard.className = "score-card";

    const scoreCircle = document.createElement("div");
    scoreCircle.className = "score-circle";

    scoreCircle.style.setProperty("--score", `${score}%`);

    const scoreValue = document.createElement("span");
    scoreValue.textContent = `${score}%`;

    scoreCircle.appendChild(scoreValue);

    const scoreInfo = document.createElement("div");

    const scoreTitle = document.createElement("h3");
    scoreTitle.textContent = "Resume Match Score";

    const scoreDescription = document.createElement("p");
    scoreDescription.textContent =
        "Estimated relevance of your resume to this job description. Not an ATS score or hiring probability.";

    scoreInfo.append(scoreTitle, scoreDescription);
    scoreCard.append(scoreCircle, scoreInfo);

    resultsContent.appendChild(scoreCard);

    // Candidate summary
    addTextCard(
        "Candidate Summary",
        analysis.candidate_summary
    );

    // Skills
    addSkillCard(
        "Technical Skills",
        analysis.technical_skills,
        "technical"
    );

    addSkillCard(
        "Soft Skills",
        analysis.soft_skills,
        "soft"
    );

    addSkillCard(
        "Matched Skills",
        analysis.matched_skills,
        "matched"
    );

    addSkillCard(
        "Missing Skills",
        analysis.missing_skills,
        "missing"
    );

    // Projects
    addProjectCard(analysis.projects);

    // Experience
    addTextCard(
        "Experience Summary",
        analysis.experience_summary
    );

    // Suggestions
    addSkillCard(
        "Improvement Suggestions",
        analysis.improvement_suggestions,
        "suggestions"
    );

    analysisResults.hidden = false;
}


// Create ordinary text cards
function addTextCard(title, content) {
    const card = document.createElement("div");
    card.className = "analysis-section";

    const heading = document.createElement("h3");
    heading.textContent = title;

    const paragraph = document.createElement("p");
    paragraph.textContent = content || "Not provided.";

    card.append(heading, paragraph);
    resultsContent.appendChild(card);
}


// Create skill tags and lists
function addSkillCard(title, items, type) {
    const card = document.createElement("div");
    card.className = `analysis-section ${type}-card`;

    const heading = document.createElement("h3");
    heading.textContent = title;

    card.appendChild(heading);

    if (!Array.isArray(items) || items.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No information available.";
        card.appendChild(emptyMessage);
    } else {
        const tagContainer = document.createElement("div");
        tagContainer.className = "skill-tags";

        items.forEach(item => {
            const tag = document.createElement("span");
            tag.className = `skill-tag ${type}-tag`;
            tag.textContent =
                typeof item === "object"
                    ? JSON.stringify(item)
                    : String(item);

            tagContainer.appendChild(tag);
        });

        card.appendChild(tagContainer);
    }

    resultsContent.appendChild(card);
}


// Display projects as separate cards
function addProjectCard(projects) {
    const card = document.createElement("div");
    card.className = "analysis-section projects-card";

    const heading = document.createElement("h3");
    heading.textContent = "Projects";

    card.appendChild(heading);

    if (!Array.isArray(projects) || projects.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No projects identified.";
        card.appendChild(message);
    } else {
        projects.forEach(project => {
            const projectItem = document.createElement("div");
            projectItem.className = "project-item";

            const name = document.createElement("h4");
            const description = document.createElement("p");

            if (typeof project === "object" && project !== null) {
                name.textContent = project.name || "Untitled Project";
                description.textContent =
                    project.description || "No description available.";

                projectItem.append(name, description);

                if (Array.isArray(project.technologies)) {
                    const technologies = document.createElement("p");
                    technologies.className = "project-technologies";
                    technologies.textContent =
                        "Technologies: " +
                        project.technologies.join(", ");

                    projectItem.appendChild(technologies);
                }
            } else {
                name.textContent = String(project);
                projectItem.appendChild(name);
            }

            card.appendChild(projectItem);
        });
    }

    resultsContent.appendChild(card);
}
