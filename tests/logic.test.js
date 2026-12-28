const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../site/logic.js");

const now = "2026-12-28T10:00:00.000Z";

test("1. Registers a normalized batch without mutating records", () => {
  const records = [];
  const result = E.register(records, {
    batch: "rb-101",
    material: "Paper",
    weight: "25.50"
  }, "id-1", now);

  assert.equal(result.length, 1);
  assert.equal(result[0].batch, "RB-101");
  assert.equal(result[0].weight, 25.5);
  assert.equal(records.length, 0);
});

test("2. Rejects duplicate batch IDs regardless of case", () => {
  const records = E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "25.50"
  }, "id-1", now);

  assert.throws(() => E.register(records, {
    batch: "rb-101",
    material: "Plastic",
    weight: "10.25"
  }, "id-2", now), /already exists/);

  const processed = E.process(records, "id-1", now);

  assert.throws(() => E.register(processed, {
    batch: "RB-101",
    material: "Metal",
    weight: "5"
  }, "id-3", now), /already exists/);
});

test("3. Registers independent batches and calculates totals", () => {
  let records = E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "25.50"
  }, "id-1", now);

  records = E.register(records, {
    batch: "RB-102",
    material: "Plastic",
    weight: "10.25"
  }, "id-2", now);

  assert.deepEqual(E.totals(records), {
    total: 2,
    pending: 2,
    processed: 0,
    weight: 35.75
  });
});

test("4. Validates batch ID, material and weight boundaries", () => {
  for (const batch of ["101", "RB-12", "RB-1234567"]) {
    assert.throws(() => E.register([], {
      batch,
      material: "Paper",
      weight: "10"
    }, "id-1", now));
  }

  assert.throws(() => E.register([], {
    batch: "RB-101",
    material: "Wood",
    weight: "10"
  }, "id-1", now));

  for (const weight of ["0", "1000.01", "1.234", "abc", ""]) {
    assert.throws(() => E.register([], {
      batch: "RB-101",
      material: "Paper",
      weight
    }, "id-1", now));
  }

  assert.doesNotThrow(() => E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "0.01"
  }, "id-1", now));

  assert.doesNotThrow(() => E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "1000"
  }, "id-1", now));
});

test("5. Processes a pending batch and retains its details", () => {
  const records = E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "25.50"
  }, "id-1", now);

  const result = E.process(records, "id-1", now);

  assert.equal(result[0].status, "processed");
  assert.equal(result[0].processedAt, now);
  assert.equal(result[0].batch, "RB-101");
  assert.equal(result[0].weight, 25.5);
  assert.equal(records[0].status, "pending");
});

test("6. Rejects unknown or already processed records and duplicate IDs", () => {
  assert.throws(() => E.process([], "missing", now));

  const records = E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "25.50"
  }, "id-1", now);

  assert.throws(() => E.register(records, {
    batch: "RB-102",
    material: "Plastic",
    weight: "10"
  }, "id-1", now));

  const processed = E.process(records, "id-1", now);
  assert.throws(() => E.process(processed, "id-1", now));
  assert.throws(() => E.process(records, "id-1", "invalid-date"));
});

test("7. Filters batches and calculates totals correctly", () => {
  let records = E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "25.50"
  }, "id-1", now);

  records = E.register(records, {
    batch: "RB-102",
    material: "Plastic",
    weight: "10.25"
  }, "id-2", now);

  records = E.process(records, "id-1", now);

  assert.equal(E.filter(records, "all").length, 2);
  assert.equal(E.filter(records, "pending").length, 1);
  assert.equal(E.filter(records, "processed").length, 1);

  assert.deepEqual(E.totals(records), {
    total: 2,
    pending: 1,
    processed: 1,
    weight: 35.75
  });
});
