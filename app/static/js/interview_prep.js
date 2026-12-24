
const interviewForm = document.getElementById("interviewForm");
const interviewStatus = document.getElementById("interviewStatus");
const interviewResults = document.getElementById("interviewResults");
const generateButton = document.getElementById("generateInterviewButton");

interviewForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const resumeFile = document.getElementById("interviewResume").files[0];
    const jobRole = document.getElementById("jobRole").value.trim();
    const jobDescription = document.getElementById("interviewJobDescription").value.trim();

    if (!resumeFile) {
        interviewStatus.textContent = "Please upload your resume.";
        return;
    }

    if (resumeFile.type !== "application/pdf") {
        interviewStatus.textContent = "Please upload a PDF file.";
        return;
    }

    const formData = new FormData();
    formData.append("resume", resumeFile);
    formData.append("job_role", jobRole);
    formData.append("job_description", jobDescription);

    generateButton.disabled = true;
    generateButton.textContent = "Generating Questions...";
    interviewStatus.textContent = "Analyzing your resume and preparing interview questions. Please wait...";
    interviewResults.hidden = true;

    try {
        const response = await fetch("/api/interview/generate", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        displayInterviewResults(data.interview_prep);

        interviewStatus.textContent = "Interview preparation generated successfully!";

    } catch (error) {
        interviewStatus.textContent = error.message;
    } finally {
        generateButton.disabled = false;
        generateButton.textContent = "Generate Interview Preparation";
    }
});


function displayInterviewResults(data) {

    interviewResults.hidden = false;

    renderQuestionSection(
        "technicalQuestions",
        "Technical Interview Questions",
        data.technical_questions,
        true
    );

    renderQuestionSection(
        "projectQuestions",
        "Project-Based Questions",
        data.project_questions,
        false
    );

    renderQuestionSection(
        "hrQuestions",
        "HR Interview Questions",
        data.hr_questions,
        false
    );

    renderTips(data.interview_tips);

    interviewResults.scrollIntoView({
        behavior: "smooth"
    });
}


function renderQuestionSection(containerId, heading, questions, showDetails) {

    const container = document.getElementById(containerId);

    container.replaceChildren();

    const title = document.createElement("h2");
    title.textContent = heading;
    container.appendChild(title);

    questions.forEach((item, index) => {

        const card = document.createElement("div");
        card.className = "interview-question-card";

        const question = document.createElement("h3");
        question.textContent = `${index + 1}. ${item.question}`;
        card.appendChild(question);

        if (showDetails) {
            const details = document.createElement("p");
            details.textContent =
                `Topic: ${item.topic || "General"} | Difficulty: ${item.difficulty || "Not specified"}`;
            card.appendChild(details);
        }

        const answerHeading = document.createElement("h4");
        answerHeading.textContent = "Sample Answer";
        card.appendChild(answerHeading);

        const answer = document.createElement("p");
        answer.textContent = item.sample_answer || "No sample answer available.";
        card.appendChild(answer);

        container.appendChild(card);
    });
}


function renderTips(tips) {

    const container = document.getElementById("interviewTips");
    container.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = "Interview Preparation Tips";
    container.appendChild(heading);

    const list = document.createElement("ul");

    tips.forEach(tip => {
        const item = document.createElement("li");
        item.textContent = tip;
        list.appendChild(item);
    });

    container.appendChild(list);
}
