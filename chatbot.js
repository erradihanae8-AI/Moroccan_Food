
// 1. Select HTML elements
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendChatBtn = document.getElementById("sendChatBtn");

// 2. Display a message in the chat
function displayMessage(message, sender) {
    const messageElement = document.createElement("div");

    messageElement.classList.add("chat-message", sender);
    messageElement.textContent = message;

    chatMessages.appendChild(messageElement);

    // Automatically scroll to the latest message
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// 3. Send the message to FastAPI
async function sendMessage() {

    const message = chatInput.value.trim();

    // Check if input is empty
    if (!message) {
        return;
    }

    // Display user's message
    displayMessage(message, "user");

    // Clear input
    chatInput.value = "";

    // Disable button while waiting
    sendChatBtn.disabled = true;
    sendChatBtn.textContent = "Thinking...";

    // Display loading message
    const loadingElement = document.createElement("div");
    loadingElement.classList.add("chat-message", "bot");
    loadingElement.textContent = "Preparing your answer...";
    chatMessages.appendChild(loadingElement);

    try {

        // Send request to FastAPI
        const response = await fetch("http://127.0.0.1:8000/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })
        });

        // Check server response
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || "Something went wrong.");
        }

        // Read JSON response
        const data = await response.json();

        // Remove loading message
        loadingElement.remove();

        // Display AI response
        displayMessage(data.bot_response, "bot");

    } catch (error) {

        loadingElement.remove();

        displayMessage(
            "Sorry, I couldn't connect to the AI assistant. Please try again.",
            "bot"
        );

        console.error("Chatbot error:", error);

    } finally {

        // Enable button again
        sendChatBtn.disabled = false;
        sendChatBtn.textContent = "Send";

        chatInput.focus();
    }
}

// 4. Click on Send button
sendChatBtn.addEventListener("click", sendMessage);

// 5. Send message using Enter key
chatInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});

const chatbotToggle = document.getElementById("chatbotToggle");
const chatbotWindow = document.getElementById("chatbotWindow");
const closeChatbot = document.getElementById("closeChatbot");

chatbotToggle.addEventListener("click", () => {
    const isHidden = chatbotWindow.classList.toggle("hidden");
    chatbotToggle.setAttribute("aria-expanded", String(!isHidden));
});

closeChatbot.addEventListener("click", () => {
    chatbotWindow.classList.add("hidden");
    chatbotToggle.setAttribute("aria-expanded", "false");
});
