import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

// Exercise the production event handler with controlled browser API outcomes.
// Browser acceptance separately checks its button binding and manual selection.
const filename = new URL("../components/email-contact.tsx", import.meta.url);
const source = ts.createSourceFile(filename.pathname, await readFile(filename, "utf8"), ts.ScriptTarget.ESNext, true, ts.ScriptKind.TSX);
let handler;
function visit(node) {
  if (ts.isFunctionDeclaration(node) && node.name?.text === "copyEmail") handler = node.getText(source);
  ts.forEachChild(node, visit);
}
visit(source);
assert.ok(handler, "Contact copy handler exists");

function contact(clipboard) {
  const states = [];
  const manual = [];
  const code = ts.transpileModule(handler, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const run = vm.runInNewContext(`${code}\ncopyEmail`, {
    EMAIL: "test@example.invalid", navigator: { clipboard },
    setStatus: (state) => states.push(state),
    setManualOpen: (open) => manual.push(open),
  });
  return { run, states, manual };
}

test("copy only reports success after the browser accepts the full address", async () => {
  let accept;
  let received;
  const copy = contact({ writeText: (text) => { received = text; return new Promise((resolve) => { accept = resolve; }); } });
  const pending = copy.run();
  assert.equal(received, "test@example.invalid");
  assert.deepEqual(copy.states, ["copying"]);
  accept();
  await pending;
  assert.deepEqual(copy.states, ["copying", "copied"]);
  assert.deepEqual(copy.manual, []);
});

test("denied clipboard access opens the manual path and a retry can succeed", async () => {
  let denied = true;
  const copy = contact({ writeText: async () => { if (denied) throw new Error("NotAllowedError"); } });
  await copy.run();
  assert.deepEqual(copy.states, ["copying", "failed"]);
  assert.deepEqual(copy.manual, [true]);
  denied = false;
  await copy.run();
  assert.deepEqual(copy.states.slice(-2), ["copying", "copied"]);
});

test("browsers without Clipboard API still offer manual copying", async () => {
  const copy = contact(undefined);
  await copy.run();
  assert.deepEqual(copy.states, ["copying", "failed"]);
  assert.deepEqual(copy.manual, [true]);
});
