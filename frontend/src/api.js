/**
 * Retrieves a conversation node from the Express backend.
 *
 * @param {string} nodeId - The ID of the requested node.
 * @returns {Promise<Object>} The conversation node data.
 * @throws {Error} If the request fails.
 */
export async function fetchConversationNode(nodeId) {
    const response = await fetch(
        `/api/conversation/${encodeURIComponent(nodeId)}`
    );

    if (!response.ok) {
        throw new Error("Failed to load conversation");
    }

    return await response.json();
}