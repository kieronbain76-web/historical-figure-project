
import { useState, useEffect } from "react";

function App() {
    const [conversation, setConversation] = useState(null);
    const [history, setHistory] = useState([]);
    const [error, setError] = useState("");

    // Retrieve a conversation node from the backend
    async function loadNode(nodeId) {
        try {
            const response = await fetch(
                `http://localhost:3000/api/conversation/${nodeId}`
            );

            if (!response.ok) {
                throw new Error("Failed to load conversation");
            }

            const data = await response.json();
            setConversation(data);
            setError("");
            return true;
        } catch (error) {
            setError(error.message);
            return false;
        }
    }

    // Load the starting dialogue
    useEffect(() => {
        loadNode("start");
    }, []);

    // Handle a conversation choice
    async function selectChoice(nextNode) {
        if (await loadNode(nextNode)) {
            setHistory([...history, conversation.id]);
        }
    }

    // Return to the previous conversation node
    async function goBack() {
        const previousNode = history[history.length - 1];

        if (await loadNode(previousNode)) {
            setHistory(history.slice(0, -1));
        }
    }

    // Restart the conversation
    async function restart() {
        if (await loadNode("start")) {
            setHistory([]);
        }
    }

    if (!conversation) {
        return <p>{error || "Loading conversation..."}</p>;
    }

    return (
        <div>
            <h1>{conversation.character}</h1>

            <p>{conversation.dialogue}</p>

            {error && <p>{error}</p>}

            <div>
                {conversation.choices.map((choice, index) => (
                    <button
                        key={index}
                        onClick={() => selectChoice(choice.next)}
                    >
                        {choice.text}
                    </button>
                ))}
            </div>

            <hr />

            <button
                onClick={goBack}
                disabled={history.length === 0}
            >
                Back
            </button>

            <button onClick={restart}>
                Restart
            </button>
        </div>
    );
}

export default App;
