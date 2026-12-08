/**
 * Displays the historical figure's portrait
 * and biographical information.
 *
 * @param {Object} props
 * @param {string} props.character - Character name.
 */
function CharacterProfile({ character }) {
    return (
        <aside className="character-profile">
            <img
                className="character-portrait"
                src="/Portrait_of_King_Henry_VIII.jpg"
                alt="Painted portrait of King Henry VIII"
            />

            <h2>{character}</h2>

            <p className="character-dates">
                1491 – 1547
            </p>

            <div className="character-details">
                <h3>House of Tudor</h3>
                <p>King of England</p>
                <p>Reign: 1509–1547</p>
            </div>

            <p className="character-description">
                Explore the life, decisions and legacy
                of one of England's most famous monarchs.
            </p>

        </aside>
    );
}

export default CharacterProfile;