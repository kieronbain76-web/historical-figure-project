/**
 * Displays a message from user or figure
 * @param {Object} props
 * @param {string} props.sender - Message author.
 * @param {string} props.text - Message content.
 */
function ChatMessage({ sender, text }) {
    const isVisitor = sender === "You";

    return (
        <div className={`chat-message ${isVisitor ? "visitor" : "character"}`}>
            <span className="message-sender">
                {sender}
            </span>

            <p>{text}</p>
        </div>
    );
}

export default ChatMessage;