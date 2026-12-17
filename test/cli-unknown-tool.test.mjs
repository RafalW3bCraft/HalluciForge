import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

function invoke(name, args) {
  const result = spawnSync(process.execPath, ["src/cli.mjs", name], {
    input: JSON.stringify(args),
    encoding: "utf8",
    timeout: 5000,
  });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

test("CLI rejects an unknown tool after parsing valid JSON", () => {
  const control = invoke("hf_capture", {
    id: "control",
    domain: "software",
    observation: "The queue grew",
    claim: "Batching reduces latency",
    proposer: "tester",
  });
  assert.equal(control.status, 0, control.stderr);
  assert.equal(JSON.parse(control.stdout).hypothesis.id, "control");

  const name = "hf_fictional_missing_tool";
  const rejected = invoke(name, {});
  assert.notEqual(rejected.status, 0);
  assert.equal(rejected.stdout.trim(), "");
  assert.match(rejected.stderr, /unknown|unrecognized|not found|unsupported/i);
  assert.ok(rejected.stderr.includes(name), rejected.stderr);
});
