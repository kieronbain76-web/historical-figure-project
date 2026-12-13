const artefacts = require("./data/artefacts.json");
const express = require("express");
const cors = require("cors");
const conversation = require("./data/conversation.json");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Test endpoint
app.get("/api/test", (req, res) => {
    res.json({
        message: "Historical Figure API is working!"
    });
});

/**
 * Retrieves the artefacts unlocked by a conversation node.
 *
 * @param {Object} node - The conversation node.
 * @returns {Array} The associated artefact information.
 */
function getNodeArtefacts(node) {
    const ids = node.unlockArtefacts || [];

    return ids
        .filter(id => Object.hasOwn(artefacts, id))
        .map(id => ({
            id: id,
            ...artefacts[id]
        }));
}


// Start a conversation
app.get("/api/conversation/start", (req, res) => {
    const startId = conversation.startNode;

    res.json({
    character: conversation.character,
    id: startId,
    ...conversation.nodes[startId],
    artefacts: getNodeArtefacts(conversation.nodes[startId]),
    totalArtefacts: Object.keys(artefacts).length
    });
});

// Retrieve a specific conversation node
app.get("/api/conversation/:id", (req, res) => {
    const nodeId = req.params.id;

    if (!Object.hasOwn(conversation.nodes, nodeId)) {
        return res.status(404).json({
            error: "Conversation node not found"
        });
    }

    res.json({
    character: conversation.character,
    id: nodeId,
    ...conversation.nodes[nodeId],
    artefacts: getNodeArtefacts(conversation.nodes[nodeId]),
    totalArtefacts: Object.keys(artefacts).length
});
});

// Start the server, but only when this file is run directly (not by the tests)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = app;

