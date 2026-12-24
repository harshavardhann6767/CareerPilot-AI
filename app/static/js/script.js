
// =====================================
// CAREERPILOT AI - CHATBOT
// =====================================

const chatForm = document.getElementById("chatForm");

const userInput = document.getElementById("userInput");

const chatMessages = document.getElementById("chatMessages");

const sendButton = document.getElementById("sendButton");


// =====================================
// DISPLAY CHAT MESSAGES
// =====================================

function addMessage(message, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.className =
        sender === "user" ? "user-message" : "bot-message";


    const avatar = document.createElement("div");

    avatar.className =
        sender === "user" ? "top-avatar" : "bot-avatar";

    avatar.textContent =
        sender === "user" ? "You" : "✦";


    const content = document.createElement("div");

    content.className = "message-content";


    const name = document.createElement("span");

    name.textContent =
        sender === "user" ? "You" : "CareerPilot AI";


    const text = document.createElement("p");

    // textContent prevents HTML injection
    text.textContent = message;


    content.appendChild(name);
    content.appendChild(text);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return text;
}


// =====================================
// SEND MESSAGE TO GEMINI
// =====================================

async function sendMessage(question) {

    try {

        sendButton.disabled = true;

        sendButton.innerHTML =
            '<i class="bi bi-hourglass-split"></i>';


        const loadingMessage =
            addMessage("Thinking...", "bot");


        const response = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question
            })

        });


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.error || "Something went wrong."
            );

        }


        // Replace loading message with Gemini response

        loadingMessage.textContent = data.answer;


    } catch (error) {

        addMessage(
            error.message || "Unable to connect to CareerPilot AI.",
            "bot"
        );

    } finally {

        sendButton.disabled = false;

        sendButton.innerHTML =
            '<i class="bi bi-send-fill"></i>';

        userInput.focus();

    }

}


// =====================================
// FORM SUBMISSION
// =====================================

chatForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const question = userInput.value.trim();


    if (!question) {
        return;
    }


    // Display user message

    addMessage(question, "user");


    // Clear input

    userInput.value = "";


    // Send question to backend

    await sendMessage(question);

});
