// @vitest-environment jsdom
// tests for moving around the conversation: choices, back and restart (App.jsx)
// run with npm test

import { test, beforeEach, afterEach } from "vitest";
import assert from "node:assert";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";

import App from "../src/App.jsx";
import conversation from "../../backend/data/conversation.json";
import artefacts from "../../backend/data/artefacts.json";

const nodes = conversation.nodes;
const total = Object.keys(artefacts).length;

// pretend to be the backend, so the server doesn't need to be running
async function fakeFetch(url) {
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

// runs before each test: set up the fake things, then load the app
beforeEach(() => {
    globalThis.fetch = fakeFetch;

    // the test browser can't play sounds or check motion settings, so fake those too
    globalThis.Audio = class {
        play() {
            return Promise.resolve();
        }
    };
    window.matchMedia = () => ({ matches: false });

    render(<App />);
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

// the back button is the one with the arrow in it
function backButton() {
    return screen.getByRole("button", { name: /Back/ });
}

// how many messages are showing in the chat
function messageCount() {
    return document.querySelectorAll(".conversation-history > *").length;
}

// picking a choice should show Einstein's next answer
test("clicking a choice shows the next dialogue", async () => {
    await click("Personal life");

    assert.ok(await screen.findByText(nodes.personal_life.dialogue));
});

// the chat is a log, so what you picked should be added to it
test("the chosen option is added to the chat", async () => {
    await click("Personal life");
    await screen.findByText(nodes.personal_life.dialogue);

    // the first message should now be in the log with your answer under it
    assert.ok(screen.getByText(nodes.start.dialogue));
    assert.ok(screen.getByText("Personal life"));
});

// there's nothing to go back to at the start
test("back button is disabled at the start", async () => {
    await screen.findByText(nodes.start.dialogue);

    assert.strictEqual(backButton().disabled, true);
});

// back should go to the last thing Einstein said
test("back goes to the previous dialogue", async () => {
    await click("Personal life");
    await screen.findByText(nodes.personal_life.dialogue);

    fireEvent.click(backButton());

    await waitFor(() => {
        assert.ok(!screen.queryByText(nodes.personal_life.dialogue), "old dialogue is still showing");
    });
    assert.ok(screen.getByText(nodes.start.dialogue));
    assert.strictEqual(backButton().disabled, true);
});

// going back should take the choice out of the chat as well
test("back removes the choice from the chat", async () => {
    await click("Personal life");
    await screen.findByText(nodes.personal_life.dialogue);
    const before = messageCount();

    fireEvent.click(backButton());

    await waitFor(() => {
        assert.ok(messageCount() < before, "chat should be shorter after going back");
    });
});

// restart should put us back on the first dialogue with a clean chat
test("restart goes back to the start", async () => {
    await click("Personal life");
    await click("What was your childhood like?");
    await screen.findByText(nodes.childhood.dialogue);

    await click(/Restart/);

    await waitFor(() => {
        assert.ok(!screen.queryByText(nodes.childhood.dialogue), "old dialogue is still showing");
    });
    assert.ok(screen.getByText(nodes.start.dialogue));
    assert.strictEqual(backButton().disabled, true);
});
