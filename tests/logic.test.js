const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../site/logic.js");

const now = "2026-12-28T10:00:00.000Z";

test("1. Registers a normalized batch without mutating records", () => {
  const records = [];
  const result = E.register(records, {
    batch: "rb-101",
    material: "Paper",
    weight: "25.50",
    contamination: "10"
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
    weight: "25.50",
    contamination: "10"
  }, "id-1", now);

  assert.throws(() => E.register(records, {
    batch: "rb-101",
    material: "Plastic",
    weight: "10.25",
    contamination: "10"
  }, "id-2", now), /already exists/);

  const processed = E.process(records, "id-1", now);

  assert.throws(() => E.register(processed, {
    batch: "RB-101",
    material: "Metal",
    weight: "5",
    contamination: "10"
  }, "id-3", now), /already exists/);
});

test("3. Registers independent batches and calculates totals", () => {
  let records = E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "25.50",
    contamination: "10"
  }, "id-1", now);

  records = E.register(records, {
    batch: "RB-102",
    material: "Plastic",
    weight: "10.25",
    contamination: "10"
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
      weight: "10",
    contamination: "10"
    }, "id-1", now));
  }

  assert.throws(() => E.register([], {
    batch: "RB-101",
    material: "Wood",
    weight: "10",
    contamination: "10"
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
    weight: "0.01",
    contamination: "10"
  }, "id-1", now));

  assert.doesNotThrow(() => E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "1000",
    contamination: "10"
  }, "id-1", now));
});

test("5. Processes a pending batch and retains its details", () => {
  const records = E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "25.50",
    contamination: "10"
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
    weight: "25.50",
    contamination: "10"
  }, "id-1", now);

  assert.throws(() => E.register(records, {
    batch: "RB-102",
    material: "Plastic",
    weight: "10",
    contamination: "10"
  }, "id-1", now));

  const processed = E.process(records, "id-1", now);
  assert.throws(() => E.process(processed, "id-1", now));
  assert.throws(() => E.process(records, "id-1", "invalid-date"));
});

test("7. Filters batches and calculates totals correctly", () => {
  let records = E.register([], {
    batch: "RB-101",
    material: "Paper",
    weight: "25.50",
    contamination: "10"
  }, "id-1", now);

  records = E.register(records, {
    batch: "RB-102",
    material: "Plastic",
    weight: "10.25",
    contamination: "10"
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


test("8. Calculates recoverable and residual weight at 0, 10 and 100 percent", () => {
  for (const [contamination, recoverable, residual] of [
    ["0", 20, 0],
    ["10", 18, 2],
    ["100", 0, 20]
  ]) {
    const [record] = E.register([], {
      batch: `RB-${String(Number(contamination) + 200).padStart(3, "0")}`,
      material: "Plastic",
      weight: "20",
      contamination
    }, `v2-${contamination}`);

    assert.equal(record.recoverableWeight, recoverable);
    assert.equal(record.residualWeight, residual);
  }
});

test("9. Rounds recoverable weight half-up to two decimals", () => {
  const [record] = E.register([], {
    batch: "RB-301",
    material: "Paper",
    weight: "1.01",
    contamination: "50"
  }, "rounding-test");

  assert.equal(record.recoverableWeight, 0.51);
  assert.equal(record.residualWeight, 0.50);
});

test("10. Rejects missing, fractional and out-of-range contamination", () => {
  for (const contamination of [undefined, "", "10.5", "-1", "101"]) {
    assert.throws(() => E.register([], {
      batch: "RB-302",
      material: "Plastic",
      weight: "20",
      contamination
    }, `invalid-${String(contamination)}`));
  }
});

test("11. Preserves V1 records without contamination fields", () => {
  const legacy = {
    id: "legacy-1",
    batch: "RB-303",
    material: "Paper",
    weight: 20,
    status: "pending",
    receivedAt: "2026-12-01T00:00:00.000Z"
  };

  assert.equal(E.filter([legacy])[0].contamination, undefined);
  assert.equal(E.filter([legacy])[0].recoverableWeight, undefined);
  assert.equal(E.filter([legacy])[0].residualWeight, undefined);
});

test("12. Keeps recoverable plus residual equal to intake weight", () => {
  const [record] = E.register([], {
    batch: "RB-304",
    material: "Glass",
    weight: "37.25",
    contamination: "17"
  }, "balance-test");

  assert.equal(
    Math.round((record.recoverableWeight + record.residualWeight) * 100),
    3725
  );
});
