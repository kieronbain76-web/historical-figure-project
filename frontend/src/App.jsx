
import { useState, useEffect } from "react";
import { fetchConversationNode } from "./api";
import ChatMessage from "./components/ChatMessage";
import CharacterProfile from "./components/CharacterProfile";
import "./App.css";
import ArtefactNotification from "./components/ArtefactNotification";
import ArtefactCollection from "./components/ArtefactCollection";

function App() {
    const [conversation, setConversation] = useState(null);
    const [history, setHistory] = useState([]);
    const [error, setError] = useState("");
    const [unlockedArtefacts, setUnlockedArtefacts] = useState([]);
    const [newArtefacts, setNewArtefacts] = useState([]);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [motionEnabled, setMotionEnabled] = useState( () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    /**
 * Adds newly discovered artefacts to the visitor's collection,
 * preventing duplicate discoveries.
 *
 * @param {Array} artefacts - Artefacts unlocked by a node.
 */
function unlockArtefacts(artefacts) {
    setUnlockedArtefacts(previous => {
        const newArtefacts = artefacts.filter(
            artefact => !previous.some(
                item => item.id === artefact.id
            )
        );

        return [...previous, ...newArtefacts];
    });
}
    
    
    // Retrieve a conversation node from the backend
    async function loadNode(nodeId) {
    try {
        const data = await fetchConversationNode(nodeId);

        setConversation(data);
        setError("");

        // Identify artefacts that have not already been discovered
        const discovered = (data.artefacts || []).filter(
            artefact => !unlockedArtefacts.some(
                item => item.id === artefact.id
            )
        );

        // Display notifications for new discoveries
        setNewArtefacts(discovered);

        if (discovered.length > 0) {
            unlockArtefacts(discovered);

            // Play the discovery sound
            if (soundEnabled) {
                const sound = new Audio("/sounds/discovery.wav");
                sound.volume = 0.4;

                sound.play().catch(error => {
                    console.warn("Discovery sound unavailable", error);
                });
            }
        }

        return true;
    } catch (error) {
        setError(error.message);
        return false;
    }
}

    // Load the starting dialogue
    useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- only runs once when the app opens
    loadNode("start");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only want this to run once
}, []);

    // dismisses discovery notifications
    useEffect(() => {
    if (newArtefacts.length === 0) return;

    const timer = setTimeout(() => {
        setNewArtefacts([]);
    }, 4500);

    return () => clearTimeout(timer);
}, [newArtefacts]);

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
    setNewArtefacts([]);
}


    // Restart the conversation
    async function restart() {
        if (await loadNode("start")) {
            setHistory([]);
        }
    }


    /**
 * Generates available conversation choices based on
 * the current node and previously discovered artefacts.
 *
 * @returns {Array} Available conversation choices.
 */
function getAvailableChoices() {
    const choices = [...conversation.choices];

    // Unlock the Artefacts menu 
    if (
        conversation.id === "start" &&
        unlockedArtefacts.length > 0
    ) {
        choices.push({
            text: `Artefacts (${unlockedArtefacts.length})`,
            next: "artefacts"
        });
    }

    // Generate choices for every discovered artefact
    if (conversation.id === "artefacts") {
        const artefactChoices = unlockedArtefacts.map(artefact => ({
            text: `Tell me about: ${artefact.title}`,
            next: artefact.next
        }));

        return [...artefactChoices, ...choices];
    }

    return choices;
}



        if (!conversation) {
        return (
            <div className="startup-message">
                {error || "Loading conversation..."}
            </div>
        );
    }

    return (
        <div className={`museum-app ${motionEnabled ? "" : "reduced-motion"}`}>

            <header className="museum-header">
                <span className="exhibition-label">
                    The Einstein Exhibition
                </span>

                <h1>History Unfolded</h1>

                <p>An interactive journey through science and history</p>
            </header>

            <main className="museum-layout">

                <div className="museum-sidebar">

                    <CharacterProfile
                        character={conversation.character}
                    />

                    <ArtefactCollection
                        artefacts={unlockedArtefacts}
                        total={conversation.totalArtefacts || 0}
                        onSelect={selectChoice}
                    />

                </div>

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
                    {newArtefacts.length > 0 && (
                        <div className="artefact-notifications">
                            {newArtefacts.map(artefact => (
                                <ArtefactNotification
                                    key={artefact.id}
                                    artefact={artefact}
                                />
                            ))}
                        </div>
                    )}
                    <div className="conversation-choices">
                        <h3>What would you like to ask?</h3>

                        {getAvailableChoices().map((choice, index) => (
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
                        
                        <button
                            onClick={() => setSoundEnabled(previous => !previous)}
                            aria-pressed={soundEnabled}
                        >
                            {soundEnabled ? "Sound: On" : "Sound: Off"}
                        </button>

                        <button
                            onClick={() => setMotionEnabled(previous => !previous)}
                            aria-pressed={motionEnabled}
                        >
                            {motionEnabled ? "Motion: On" : "Motion: Off"}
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
