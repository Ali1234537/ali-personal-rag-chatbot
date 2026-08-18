const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const Groq = require("groq-sdk");

const { searchKnowledge } = require("./src/rag");

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.use(express.json());

app.use(express.static(
    path.join(__dirname, "public")
));

app.post("/api/chat", async (req, res) => {
    try {
        const userMessage = req.body.message;

        if (!userMessage || !userMessage.trim()) {
            return res.status(400).json({
                error: "Message is required."
            });
        }

        console.log("User:", userMessage);

        // STEP 1:
        // Retrieve relevant information about you.
        const results = await searchKnowledge(
            userMessage,
            5
        );

        console.log("Retrieved information:");

        results.forEach(result => {
            console.log(
                result.source,
                result.score
            );
        });

        // STEP 2:
        // Convert retrieved information into context.
        const context = results
            .map(result => {
                return `[Source: ${result.source}]
${result.text}`;
            })
            .join("\n\n");

        // STEP 3:
        // Ask Groq to answer using only this context.
        const completion =
            await groq.chat.completions.create({
                model: "openai/gpt-oss-20b",

                messages: [
                    {
                        role: "system",
                        content: `
You are a personal chatbot that answers questions ONLY about Ali.

You have been given retrieved information about Ali.

IMPORTANT RULES:

1. Answer only using the provided context.
2. Do not invent facts about Ali.
3. Do not guess.
4. If the answer is not in the context, say:
   "I don't have that information about Ali."
5. If the user asks about something unrelated to Ali, say:
   "I can only answer questions about Ali."
6. Keep answers natural and easy to understand.
7. Do not claim information that is not present in the context.

Retrieved context:

${context}
`
                    },
                    {
                        role: "user",
                        content: userMessage
                    }
                ]
            });

        const answer =
            completion.choices[0].message.content;

        res.json({
            answer: answer
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Something went wrong."
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `Server running on port ${PORT}`
    );
});