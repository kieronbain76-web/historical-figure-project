/**
 * Displays a notification when a visitor
 * discovers a new historical artefact.
 *
 * @param {Object} props
 * @param {Object} props.artefact - Newly discovered artefact.
 */
function ArtefactNotification({ artefact }) {
    return (
        <div className="artefact-notification" role="status">
            <span className="artefact-label">
                New artefact discovered
            </span>

            <h3>{artefact.title}</h3>

            <p>A new conversation is now available in your archive.</p>
        </div>
    );
}

export default ArtefactNotification;