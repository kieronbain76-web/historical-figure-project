/**
 * Displays the visitor's discovered artefacts
 * and overall collection progress.
 *
 * @param {Object} props
 * @param {Array} props.artefacts - Discovered artefacts.
 * @param {number} props.total - Total available artefacts.
 * @param {Function} props.onSelect - Opens an artefact conversation.
 */
function ArtefactCollection({ artefacts, total, onSelect }) {
    const discovered = artefacts.length;
    const remaining = Math.max(0, total - discovered);

    const progress = total > 0
        ? Math.min(100, (discovered / total) * 100)
        : 0;

    return (
        <section className="artefact-collection">
            <h2>Your discoveries</h2>

            <div className="discovery-counter">
                <span>Artefacts collected</span>
                <span>{discovered} / {total}</span>
            </div>

            <progress
                className="discovery-progress"
                value={discovered}
                max={total || 1}
                aria-label="Artefact discovery progress"
            />

            <p className="discovery-percentage">
                {Math.round(progress)}% discovered
            </p>

            {artefacts.map(artefact => (
                <details
                    className="collection-item"
                    key={artefact.id}
                >
                    <summary>{artefact.title}</summary>

                    {artefact.image && (
                        <img
                            src={artefact.image}
                            alt={artefact.alt || artefact.title}
                            onError={event => {
                                event.currentTarget.hidden = true;
                            }}
                        />
                    )}

                    <p className="artefact-year">
                        {artefact.year}
                    </p>

                    <p>{artefact.description}</p>

                    {artefact.sourceUrl && (
                        <a
                            href={artefact.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Historical source
                        </a>
                    )}

                    <button
                        className="artefact-discuss"
                        onClick={() => onSelect({
                            text: `Tell me about: ${artefact.title}`,
                            next: artefact.next
                        })}
                    >
                        Ask Einstein about this
                    </button>
                </details>
            ))}

            {Array.from({ length: remaining }, (_, index) => (
                <div
                    className="collection-item locked-artefact"
                    key={`locked-${index}`}
                >
                    <span aria-hidden="true">🔒</span>

                    <div>
                        <p>Undiscovered artefact</p>
                        <small>Continue exploring</small>
                    </div>
                </div>
            ))}

            {total > 0 && discovered === total && (
                <p className="collection-complete">
                    Exhibition collection complete!
                </p>
            )}
        </section>
    );
}

export default ArtefactCollection;