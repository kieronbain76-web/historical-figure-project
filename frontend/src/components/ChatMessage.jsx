/**
 * Displays a message from visitor or figure
 *
 * @param {Object} props
 * @param {string} props.sender - Message author.
 * @param {string} props.text - Message content.
 */
function ChatMessage({ sender, text }) {
    return (
        <div className="chat-message">
            <strong>{sender}:</strong>
            <p>{text}</p>
        </div>
    );
}

export default ChatMessage;