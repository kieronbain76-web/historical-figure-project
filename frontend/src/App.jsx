import { useState, useEffect } from "react";

function App() {
    const [message, setMessage] = useState("Connecting to backend...");

    useEffect(() => {
        fetch("http://localhost:3000/api/test")
            .then(response => response.json())
            .then(data => setMessage(data.message))
            .catch(error => {
                console.error(error);
                setMessage("Could not connect to backend.");
            });
    }, []);

    return (
        <div>
            <h1>Historical Figure Project</h1>
            <p>{message}</p>
        </div>
    );
}

export default App;