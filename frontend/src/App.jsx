
import { useState, useEffect } from "react";
import { fetchConversationNode } from "./api";
import ChatMessage from "./components/ChatMessage";

function App() {
    const [conversation, setConversation] = useState(null);
    const [history, setHistory] = useState([]);
    const [error, setError] = useState("");

    // Retrieve a conversation node from the backend
    async function loadNode(nodeId) {
    try {
        const data = await fetchConversationNode(nodeId);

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

    /**
 * Loads the selected conversation branch and records
 * the previous dialogue and user's choice.
 */
async function selectChoice(choice) {
    if (await loadNode(choice.next)) {
        setHistory(previous => [
            ...previous,
            {
                node: conversation,
                choice: choice.text
            }
        ]);
    }
}

    // Return to the previous conversation node
    function goBack() {
    if (history.length === 0) return;

    const previous = history[history.length - 1];

    setConversation(previous.node);
    setHistory(history.slice(0, -1));
    setError("");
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

            <div className="conversation-history">
    {history.map((entry, index) => (
        <div key={index}>
            <ChatMessage
                sender={entry.node.character}
                text={entry.node.dialogue}
            />

            <ChatMessage
                sender="You"
                text={entry.choice}
            />
        </div>
    ))}

    <ChatMessage
        sender={conversation.character}
        text={conversation.dialogue}
    />
</div>

            {error && <p>{error}</p>}

            <div>
                {conversation.choices.map((choice, index) => (
                    <button
                        key={index}
                        onClick={() => selectChoice(choice)}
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
