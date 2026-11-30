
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

// Start a conversation
app.get("/api/conversation/start", (req, res) => {
    const startId = conversation.startNode;

    res.json({
        character: conversation.character,
        id: startId,
        ...conversation.nodes[startId]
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
        ...conversation.nodes[nodeId]
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
