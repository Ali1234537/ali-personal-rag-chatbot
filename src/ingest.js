const fs = require("fs");
const path = require("path");

const { createEmbedding } = require("./embeddings");

const dataFolder = path.join(__dirname, "../data");
const outputFile = path.join(dataFolder, "knowledge.json");

function splitIntoChunks(text, chunkSize = 500) {
    const words = text.split(/\s+/);

    const chunks = [];

    for (let i = 0; i < words.length; i += chunkSize) {
        const chunk = words
            .slice(i, i + chunkSize)
            .join(" ");

        if (chunk.trim()) {
            chunks.push(chunk.trim());
        }
    }

    return chunks;
}

async function buildKnowledgeBase() {
    const files = fs
        .readdirSync(dataFolder)
        .filter(file => file.endsWith(".txt"));

    const knowledge = [];

    for (const file of files) {
        const filePath = path.join(dataFolder, file);

        console.log(`Reading ${file}...`);

        const text = fs.readFileSync(filePath, "utf8");

        const chunks = splitIntoChunks(text);

        for (const chunk of chunks) {
            console.log(`Creating embedding for ${file}...`);

            const embedding = await createEmbedding(chunk);

            knowledge.push({
                source: file,
                text: chunk,
                embedding: embedding
            });
        }
    }

    fs.writeFileSync(
        outputFile,
        JSON.stringify(knowledge, null, 2)
    );

    console.log("Knowledge base created successfully.");
    console.log(`Saved to: ${outputFile}`);
}

buildKnowledgeBase().catch(error => {
    console.error("Error building knowledge base:");
    console.error(error);
});