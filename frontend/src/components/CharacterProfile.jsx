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
                src="/Einstein_picture.jpg"
                alt="Photographic portrait of Albert Einstein"
            />

            <h2>{character}</h2>

            <p className="character-dates">
                1879 – 1955
            </p>

            <div className="character-details">
                <h3>Theoretical Physicist</h3>
                <p>German-born scientist</p>
                <p>Nobel Prize in Physics, 1921</p>
            </div>

            <p className="character-description">
                Explore the life, discoveries and ideas
                of one of history's most influential
                scientists.
            </p>
            
        </aside>
    );
}

export default CharacterProfile;