const fs = require("fs");
const path = require("path");

const { createEmbedding } = require("./embeddings");

const knowledgePath = path.join(
    __dirname,
    "../data/knowledge.json"
);

function loadKnowledge() {
    if (!fs.existsSync(knowledgePath)) {
        throw new Error(
            "knowledge.json does not exist. Run: node src/ingest.js"
        );
    }

    return JSON.parse(
        fs.readFileSync(knowledgePath, "utf8")
    );
}

function cosineSimilarity(a, b) {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];

        magnitudeA += a[i] * a[i];

        magnitudeB += b[i] * b[i];
    }

    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }

    return (
        dotProduct /
        (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB))
    );
}

async function searchKnowledge(query, topK = 5) {
    const knowledge = loadKnowledge();

    const queryEmbedding = await createEmbedding(query);

    const results = knowledge.map(item => {
        const score = cosineSimilarity(
            queryEmbedding,
            item.embedding
        );

        return {
            source: item.source,
            text: item.text,
            score: score
        };
    });

    results.sort((a, b) => b.score - a.score);

    return results.slice(0, topK);
}

module.exports = {
    searchKnowledge
};