// tests for the backend API (the routes in index.js)
// run with npm test

const test = require("node:test");
const assert = require("node:assert");

const app = require("../index.js");
const conversation = require("../data/conversation.json");
const artefacts = require("../data/artefacts.json");

let server;
let url;

// runs once before the tests: start our own copy of the server
// port 0 means "use any free port", so it won't clash if the app is already running
test.before((t, done) => {
    server = app.listen(0, () => {
        url = "http://localhost:" + server.address().port + "/api/conversation/";
        done();
    });
});

// runs once after the tests: turn the server off again, otherwise the test never finishes
test.after(() => {
    server.close();
});

// the first thing the website asks for
test("start gives back the first node", async () => {
    const response = await fetch(url + "start");
    const data = await response.json();

    assert.strictEqual(response.status, 200); // 200 means OK
    assert.strictEqual(data.id, conversation.startNode);
    assert.strictEqual(data.character, conversation.character);
    assert.ok(data.dialogue, "no dialogue was sent");
    assert.ok(data.choices.length > 0, "no choices were sent");
});

// asking for one particular node should give us that node
test("can get a node by its id", async () => {
    const response = await fetch(url + "relativity");
    const data = await response.json();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(data.id, "relativity");
    assert.strictEqual(data.dialogue, conversation.nodes.relativity.dialogue);
});

// relativity unlocks an artefact, so its details should be sent too
test("node with an artefact sends the artefact details", async () => {
    const response = await fetch(url + "relativity");
    const data = await response.json();

    const expectedId = conversation.nodes.relativity.unlockArtefacts[0];

    assert.strictEqual(data.artefacts[0].id, expectedId);
    assert.strictEqual(data.artefacts[0].title, artefacts[expectedId].title);
});

// the website uses this number for the collection progress bar
test("sends the total number of artefacts", async () => {
    const response = await fetch(url + "start");
    const data = await response.json();

    assert.strictEqual(data.totalArtefacts, Object.keys(artefacts).length);
});

// a made up id should give an error instead of crashing the server
test("unknown node gives a 404", async () => {
    const response = await fetch(url + "not_a_real_node");
    const data = await response.json();

    assert.strictEqual(response.status, 404); // 404 means not found
    assert.strictEqual(data.error, "Conversation node not found");
});
