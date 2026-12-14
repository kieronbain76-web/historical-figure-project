// @vitest-environment jsdom
// (the line above makes these tests run in a pretend browser, don't delete it)
// tests for unlocking artefacts (what happens on screen in App.jsx)
// run with npm test

import { test, beforeEach, afterEach } from "vitest";
import assert from "node:assert";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";

import App from "../src/App.jsx";
import conversation from "../../backend/data/conversation.json";
import artefacts from "../../backend/data/artefacts.json";

const total = Object.keys(artefacts).length;

// pretend to be the backend, so the server doesn't need to be running
async function fakeFetch(url) {
    const id = url.split("/").pop(); // the last part of the address is the node id
    const node = conversation.nodes[id];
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

// reads the "Artefacts collected 0 / 3" part of the page
function counter() {
    return document.querySelector(".discovery-counter").textContent;
}

// goes from the main menu to the relativity node, which unlocks the paper
async function visitRelativity() {
    await click("Scientific discoveries");
    await click("Explain your theory of relativity");
    await screen.findByText(conversation.nodes.relativity.dialogue);
}

// at the start nothing should be collected
test("starts with no artefacts", async () => {
    await screen.findByText(conversation.nodes.start.dialogue);

    assert.ok(counter().includes("0 / " + total), "counter should start at 0");
    assert.strictEqual(screen.queryByRole("button", { name: /^Artefacts/ }), null);
});

// visiting relativity should add the paper and tell the user
test("visiting a node unlocks its artefact", async () => {
    await visitRelativity();

    assert.ok(counter().includes("1 / " + total), "counter should be 1");
    assert.ok(screen.getByText("New artefact discovered"));
});

// going back to the same node shouldn't give you the same artefact again
test("same artefact is not added twice", async () => {
    await visitRelativity();
    await click("Return to main topics");
    await screen.findByText(conversation.nodes.start.dialogue);
    await visitRelativity();

    assert.ok(counter().includes("1 / " + total), "counter should still be 1");
});

// the artefacts button only shows once you've found something
test("artefacts button appears on the main menu", async () => {
    await visitRelativity();
    await click("Return to main topics");

    assert.ok(await screen.findByRole("button", { name: "Artefacts (1)" }));
});

// the artefacts menu should let you ask Einstein about what you found
test("can ask about an unlocked artefact", async () => {
    await visitRelativity();
    await click("Return to main topics");
    await click("Artefacts (1)");
    await click("Tell me about: " + artefacts.relativity_paper.title);

    assert.ok(await screen.findByText(conversation.nodes.artefact_relativity.dialogue));
});
