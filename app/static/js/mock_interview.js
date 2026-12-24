
const mockForm = document.getElementById("mockInterviewForm");

const setupSection = document.getElementById("interviewSetup");
const interviewArea = document.getElementById("mockInterviewArea");
const evaluationResult = document.getElementById("evaluationResult");
const reportSection = document.getElementById("mockInterviewReport");

const startButton = document.getElementById("startMockButton");
const submitButton = document.getElementById("submitAnswerButton");
const nextButton = document.getElementById("nextQuestionButton");
const restartButton = document.getElementById("restartInterviewButton");

const status = document.getElementById("mockInterviewStatus");
const answerStatus = document.getElementById("answerStatus");

let questions = [];
let currentIndex = 0;
let jobRole = "";
let totalScore = 0;
let completedAnswers = 0;


// 1. START MOCK INTERVIEW

mockForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const resume = document.getElementById("mockResume").files[0];
    jobRole = document.getElementById("mockJobRole").value.trim();

    if (!resume || resume.type !== "application/pdf") {
        status.textContent = "Please upload a valid PDF resume.";
        return;
    }

    const formData = new FormData();

    formData.append("resume", resume);
    formData.append("job_role", jobRole);

    startButton.disabled = true;
    startButton.textContent = "Preparing Interview...";
    status.textContent = "Generating your personalized questions. Please wait.";

    try {
        const response = await fetch("/api/mock-interview/start", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to start interview.");
        }

        questions = data.questions;
        currentIndex = 0;
        totalScore = 0;
        completedAnswers = 0;

        setupSection.hidden = true;
        interviewArea.hidden = false;
        reportSection.hidden = true;

        displayQuestion();

    } catch (error) {
        status.textContent = error.message;
    } finally {
        startButton.disabled = false;
        startButton.textContent = "Start Mock Interview";
    }
});


// 2. DISPLAY CURRENT QUESTION

function displayQuestion() {

    const question = questions[currentIndex];

    evaluationResult.hidden = true;

    document.getElementById("questionProgress").textContent =
        `Question ${currentIndex + 1} of ${questions.length}`;

    document.getElementById("progressBar").style.width =
        `${((currentIndex + 1) / questions.length) * 100}%`;

    document.getElementById("questionTopic").textContent =
        question.topic;

    document.getElementById("currentQuestion").textContent =
        question.question;

    document.getElementById("questionDifficulty").textContent =
        `Difficulty: ${question.difficulty}`;

    document.getElementById("candidateAnswer").value = "";

    answerStatus.textContent = "";

    submitButton.disabled = false;
    submitButton.textContent = "Submit Answer";
}


// 3. SUBMIT CANDIDATE ANSWER

submitButton.addEventListener("click", async function () {

    const answer = document.getElementById("candidateAnswer").value.trim();

    if (!answer) {
        answerStatus.textContent = "Please enter your answer.";
        return;
    }

    if (answer.length > 5000) {
        answerStatus.textContent = "Your answer must be under 5000 characters.";
        return;
    }

    const currentQuestion = questions[currentIndex].question;

    submitButton.disabled = true;
    submitButton.textContent = "Evaluating Answer...";
    answerStatus.textContent = "Gemini is evaluating your answer.";

    try {
        const response = await fetch("/api/mock-interview/evaluate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: currentQuestion,
                answer: answer,
                job_role: jobRole
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Answer evaluation failed.");
        }

        displayEvaluation(data.evaluation);

    } catch (error) {
        answerStatus.textContent = error.message;
        submitButton.disabled = false;
        submitButton.textContent = "Submit Answer";
    }
});


// 4. DISPLAY AI EVALUATION

function displayEvaluation(result) {

    evaluationResult.hidden = false;

    document.getElementById("answerScore").textContent =
        `Score: ${result.score}/10`;

    document.getElementById("answerRating").textContent =
        result.rating;

    renderList("answerStrengths", result.strengths);
    renderList("answerImprovements", result.improvements);

    document.getElementById("answerFeedback").textContent =
        result.feedback;

    document.getElementById("improvedAnswer").textContent =
        result.improved_answer;

    totalScore += Number(result.score);
    completedAnswers++;

    answerStatus.textContent = "Your answer has been evaluated successfully.";

    submitButton.disabled = true;
    submitButton.textContent = "Answer Evaluated";

    nextButton.textContent =
        currentIndex === questions.length - 1
            ? "View Final Report"
            : "Next Question";
}


// 5. RENDER STRENGTHS AND IMPROVEMENTS

function renderList(elementId, items) {

    const list = document.getElementById(elementId);
    list.replaceChildren();

    items.forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
    });
}


// 6. MOVE TO NEXT QUESTION

nextButton.addEventListener("click", function () {

    if (currentIndex < questions.length - 1) {
        currentIndex++;
        displayQuestion();
    } else {
        showFinalReport();
    }
});


// 7. FINAL REPORT

function showFinalReport() {

    interviewArea.hidden = true;
    reportSection.hidden = false;

    const averageScore = completedAnswers
        ? (totalScore / completedAnswers).toFixed(1)
        : 0;

    document.getElementById("finalScore").textContent =
        `Average Score: ${averageScore}/10`;

    document.getElementById("finalSummary").textContent =
        `You completed ${completedAnswers} out of ${questions.length} questions for the ${jobRole} role.`;
}


// 8. RESTART INTERVIEW

restartButton.addEventListener("click", function () {

    questions = [];
    currentIndex = 0;
    totalScore = 0;
    completedAnswers = 0;
    jobRole = "";

    mockForm.reset();

    reportSection.hidden = true;
    interviewArea.hidden = true;
    evaluationResult.hidden = true;
    setupSection.hidden = false;

    status.textContent = "";
    answerStatus.textContent = "";
});
