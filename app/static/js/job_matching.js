
const jobMatchingForm = document.getElementById("jobMatchingForm");
const jobResume = document.getElementById("jobResume");
const jobContainer = document.getElementById("jobDescriptionContainer");
const addJobButton = document.getElementById("addJobButton");
const matchJobsButton = document.getElementById("matchJobsButton");
const jobMatchingStatus = document.getElementById("jobMatchingStatus");
const jobMatchingResults = document.getElementById("jobMatchingResults");
const jobResultsContent = document.getElementById("jobResultsContent");

let jobCount = 1;


// Add another job description
addJobButton.addEventListener("click", function () {
    if (jobCount >= 5) {
        jobMatchingStatus.textContent =
            "You can compare a maximum of 5 jobs at once.";
        return;
    }

    jobCount++;

    const jobCard = document.createElement("div");
    jobCard.className = "job-input-card";

    const label = document.createElement("label");
    label.textContent = `Job Description ${jobCount}`;

    const textarea = document.createElement("textarea");
    textarea.name = "job_descriptions";
    textarea.className = "job-description";
    textarea.rows = 7;
    textarea.required = true;
    textarea.placeholder = "Paste another job description...";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-job-button";
    removeButton.textContent = "Remove Job";

    removeButton.addEventListener("click", function () {
        jobCard.remove();
        updateJobLabels();
    });

    jobCard.append(label, textarea, removeButton);
    jobContainer.appendChild(jobCard);

    jobMatchingStatus.textContent = "";
    updateJobLabels();
});


// Update job numbers after removing a field
function updateJobLabels() {
    const cards = jobContainer.querySelectorAll(".job-input-card");

    jobCount = cards.length;

    cards.forEach((card, index) => {
        card.querySelector("label").textContent =
            `Job Description ${index + 1}`;
    });
}


// Submit job matching request
jobMatchingForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const file = jobResume.files[0];

    if (!file) {
        jobMatchingStatus.textContent = "Please upload your resume PDF.";
        return;
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {
        jobMatchingStatus.textContent = "Only PDF files are allowed.";
        return;
    }

    const descriptions = [
        ...jobContainer.querySelectorAll(".job-description")
    ].map(textarea => textarea.value.trim());

    if (descriptions.some(description => !description)) {
        jobMatchingStatus.textContent =
            "Please complete all job description fields.";
        return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    descriptions.forEach(description => {
        formData.append("job_descriptions", description);
    });

    try {
        matchJobsButton.disabled = true;
        addJobButton.disabled = true;

        matchJobsButton.textContent = "Finding Matches...";
        jobMatchingStatus.textContent =
            "CareerPilot AI is comparing your resume with the jobs...";

        jobMatchingResults.hidden = true;

        const response = await fetch("/api/jobs/match", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Job matching failed.");
        }

        displayJobResults(data.results);

        jobMatchingStatus.textContent =
            "Job matching completed successfully!";

    } catch (error) {
        jobMatchingStatus.textContent = error.message;

    } finally {
        matchJobsButton.disabled = false;
        addJobButton.disabled = false;
        matchJobsButton.textContent = "Find Matching Jobs";
    }
});


// Display ranked job results
function displayJobResults(results) {
    jobResultsContent.replaceChildren();

    if (!Array.isArray(results) || results.length === 0) {
        jobMatchingStatus.textContent = "No matching results were returned.";
        return;
    }

    results.forEach((job, index) => {
        const card = document.createElement("div");
        card.className = "job-result-card";

        const rank = document.createElement("span");
        rank.className = "job-rank";
        rank.textContent = `#${index + 1} Best Match`;

        const title = document.createElement("h3");
        title.textContent = job.job_title || "Job Opportunity";

        const company = document.createElement("p");
        company.className = "job-company";
        company.textContent = job.company || "Company not specified";

        const score = document.createElement("div");
        score.className = "job-match-score";
        score.textContent = `${job.match_score}% Match`;

        card.append(rank, title, company, score);

        addJobSection(card, "Matched Skills", job.matched_skills);
        addJobSection(card, "Missing Skills", job.missing_skills);
        addJobSection(card, "Relevant Experience", job.relevant_experience);
        addJobSection(card, "Why This Job Matches", job.match_reason);
        addJobSection(card, "Recommendations", job.recommendations);

        jobResultsContent.appendChild(card);
    });

    jobMatchingResults.hidden = false;
}


// Add individual result sections safely
function addJobSection(card, title, content) {
    const section = document.createElement("div");
    section.className = "job-result-section";

    const heading = document.createElement("h4");
    heading.textContent = title;

    section.appendChild(heading);

    if (Array.isArray(content)) {
        const list = document.createElement("ul");

        content.forEach(item => {
            const li = document.createElement("li");
            li.textContent = String(item);
            list.appendChild(li);
        });

        section.appendChild(list);

    } else {
        const paragraph = document.createElement("p");
        paragraph.textContent = content || "Not provided.";
        section.appendChild(paragraph);
    }

    card.appendChild(section);
}
