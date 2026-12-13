// tests for the conversation data (conversation.json and artefacts.json)
// run with npm test

const test = require("node:test");
const assert = require("node:assert");

const conversation = require("../data/conversation.json");
const artefacts = require("../data/artefacts.json");

const nodes = conversation.nodes;

// checks if the conversation has somewhere to start
test("start node exists", () => {
    assert.ok(nodes[conversation.startNode], "start node is missing");
});

// every node needs some dialogue and at least one button or the user gets stuck
test("every node has dialogue and choices", () => {
    for (const id in nodes) {
        assert.ok(nodes[id].dialogue, id + " has no dialogue");
        assert.ok(nodes[id].choices.length > 0, id + " has no choices");
    }
});

// goes through every button and checks the node it points to is real
// (this catches spelling mistakes in "next")
test("every choice goes to a real node", () => {
    for (const id in nodes) {
        for (const choice of nodes[id].choices) {
            assert.ok(nodes[choice.next], id + " links to missing node " + choice.next);
        }
    }
});

// same thing but for the "Ask Einstein about this" button on artefacts
test("every artefact goes to a real node", () => {
    for (const id in artefacts) {
        const next = artefacts[id].next;
        assert.ok(nodes[next], id + " links to missing node " + next);
    }
});

// the server just ignores an artefact ID it doesn't recognise, so we wouldn't notice a typo here without a test
test("every unlocked artefact exists", () => {
    for (const id in nodes) {
        // most nodes don't unlock anything so use an empty list
        const unlocks = nodes[id].unlockArtefacts || [];

        for (const artefactId of unlocks) {
            assert.ok(artefacts[artefactId], id + " unlocks missing artefact " + artefactId);
        }
    }
});

// makes sure it's possible to collect all of the artefacts
test("every artefact can be unlocked", () => {
    for (const artefactId in artefacts) {
        let found = false;

        for (const id in nodes) {
            const unlocks = nodes[id].unlockArtefacts || [];

            if (unlocks.includes(artefactId)) {
                found = true;
            }
        }

        assert.ok(found, "nothing unlocks " + artefactId);
    }
});
