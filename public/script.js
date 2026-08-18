const messageInput =
    document.getElementById("message-input");

const sendButton =
    document.getElementById("send-button");

const chatBox =
    document.getElementById("chat-box");

function addMessage(message, type) {
    const div = document.createElement("div");

    div.className = `message ${type}`;

    div.textContent = message;

    chatBox.appendChild(div);

    chatBox.scrollTop =
        chatBox.scrollHeight;
}

async function sendMessage() {

    const message =
        messageInput.value.trim();

    if (!message) {
        return;
    }

    addMessage(message, "user");

    messageInput.value = "";

    addMessage("Thinking...", "bot");

    try {

        const response = await fetch(
            "/api/chat",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    message: message
                })
            }
        );

        const data =
            await response.json();

        const messages =
            document.querySelectorAll(
                ".message.bot"
            );

        messages[messages.length - 1]
            .remove();

        if (data.answer) {

            addMessage(
                data.answer,
                "bot"
            );

        } else {

            addMessage(
                "Something went wrong.",
                "bot"
            );
        }

    } catch (error) {

        console.error(error);

        const messages =
            document.querySelectorAll(
                ".message.bot"
            );

        messages[messages.length - 1]
            .remove();

        addMessage(
            "Could not connect to the server.",
            "bot"
        );
    }
}

sendButton.addEventListener(
    "click",
    sendMessage
);

messageInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {
            sendMessage();
        }

    }
);