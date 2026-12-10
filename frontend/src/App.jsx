
import { useState, useEffect } from "react";
import { fetchConversationNode } from "./api";
import ChatMessage from "./components/ChatMessage";
import CharacterProfile from "./components/CharacterProfile";
import "./App.css";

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
        return (
            <div className="startup-message">
                {error || "Loading conversation..."}
            </div>
        );
    }

    return (
        <div className="museum-app">

            <header className="museum-header">
                <span className="exhibition-label">
                    The Einstein Exhibition
                </span>

                <h1>History Unfolded</h1>

                <p>An interactive journey through science and history</p>
            </header>

            <main className="museum-layout">

                <CharacterProfile
                    character={conversation.character}
                />

                <section
                    className="conversation-panel"
                    aria-labelledby="court-heading"
                >
                    <div className="conversation-header">
                        <h2 id="court-heading">
                            Einstein's Study
                        </h2>
                        <p>Speak with Einstein</p>
                    </div>

                    <div
                        className="conversation-history"
                        role="log"
                        aria-label="Conversation transcript"
                        tabIndex={0}
                    >
                        {history.map((entry, index) => (
                            <div key={index} className="exchange">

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

                    {error && (
                        <p className="error-message" role="alert">
                            {error}
                        </p>
                    )}

                    <div className="conversation-choices">
                        <h3>What would you like to ask?</h3>

                        {conversation.choices.map((choice, index) => (
                            <button
                                className="choice-button"
                                key={index}
                                onClick={() => selectChoice(choice)}
                            >
                                {choice.text}
                                <span aria-hidden="true">›</span>
                            </button>
                        ))}
                    </div>

                    <div className="conversation-controls">
                        <button
                            onClick={goBack}
                            disabled={history.length === 0}
                        >
                            ← Back
                        </button>

                        <button onClick={restart}>
                            Restart ↻
                        </button>
                    </div>

                </section>

            </main>

            <footer className="museum-footer">
                An interactive educational experience.
                Dialogue is historically inspired and dramatised.
            </footer>

        </div>
    );
}

export default App;
