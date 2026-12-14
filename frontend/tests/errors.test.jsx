// @vitest-environment jsdom
// (same as the other test files, line above makes these tests run in a pretend browser, don't delete it)
// tests for what the user sees when the backend fails (App.jsx)
// run with npm test

import { test, beforeEach, afterEach } from "vitest";
import assert from "node:assert";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";

import App from "../src/App.jsx";
import conversation from "../../backend/data/conversation.json";
import artefacts from "../../backend/data/artefacts.json";

const nodes = conversation.nodes;
const total = Object.keys(artefacts).length;

// switch this to false in a test to make the "backend" fail
let backendWorking = true;

// pretend to be the backend, so the server doesn't need to be running
async function fakeFetch(url) {
    // a failed request, like the server being down or sending back an error
    if (!backendWorking) {
        return { ok: false, json: async () => ({}) };
    }

    const id = url.split("/").pop(); // the last part of the address is the node id
    const node = nodes[id];
    const unlocks = node.unlockArtefacts || [];

    const data = {
        character: conversation.character,
        id: id,
        ...node,
        artefacts: unlocks.map(artefactId => ({ id: artefactId, ...artefacts[artefactId] })),
        totalArtefacts: total
    };

    return { ok: true, json: async () => data };
}

// runs before each test: the backend works unless a test turns it off
beforeEach(() => {
    backendWorking = true;
    globalThis.fetch = fakeFetch;

    // the test browser can't play sounds or check motion settings, so fake those too
    globalThis.Audio = class {
        play() {
            return Promise.resolve();
        }
    };
    window.matchMedia = () => ({ matches: false });
});

// runs after each test: clear the screen so every test starts fresh
afterEach(() => {
    cleanup();
});

// waits for a button to appear, then clicks it
async function click(text) {
    const button = await screen.findByRole("button", { name: text });
    fireEvent.click(button);
}

// how many messages are showing in the chat
function messageCount() {
    return document.querySelectorAll(".conversation-history > *").length;
}

// if the very first load fails the user should see an error, not a blank page
test("shows an error if the conversation can't load at the start", async () => {
    backendWorking = false;
    render(<App />);

    assert.ok(await screen.findByText("Failed to load conversation"));
});

// if a click fails halfway through, the user should be told about it
test("shows an error message if a choice fails to load", async () => {
    render(<App />);
    await screen.findByText(nodes.start.dialogue);

    backendWorking = false;
    await click("Personal life");

    const alert = await screen.findByRole("alert");
    assert.ok(alert.textContent.includes("Failed to load conversation"));
});

// the user shouldn't lose their place when something goes wrong
test("current dialogue stays on screen after an error", async () => {
    render(<App />);
    await screen.findByText(nodes.start.dialogue);

    backendWorking = false;
    await click("Personal life");
    await screen.findByRole("alert");

    assert.ok(screen.getByText(nodes.start.dialogue));
    assert.ok(!screen.queryByText(nodes.personal_life.dialogue), "new dialogue should not show");
});

// a choice that failed shouldn't be saved in the chat as if it worked
test("a failed choice is not added to the chat", async () => {
    render(<App />);
    await screen.findByText(nodes.start.dialogue);
    const before = messageCount();

    backendWorking = false;
    await click("Personal life");
    await screen.findByRole("alert");

    assert.strictEqual(messageCount(), before);
    assert.ok(screen.getByRole("button", { name: /Back/ }).disabled, "back should still be disabled");
});

// once the backend is working again the user should be able to carry on
test("the error goes away when the next click works", async () => {
    render(<App />);
    await screen.findByText(nodes.start.dialogue);

    backendWorking = false;
    await click("Personal life");
    await screen.findByRole("alert");

    backendWorking = true;
    await click("Personal life");

    assert.ok(await screen.findByText(nodes.personal_life.dialogue));
    await waitFor(() => {
        assert.ok(!screen.queryByRole("alert"), "error should be gone");
    });
});
