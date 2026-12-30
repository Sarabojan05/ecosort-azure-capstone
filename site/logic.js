(function (root) {
  "use strict";

  const materials = ["Paper", "Plastic", "Metal", "Glass"];

  function register(records, input, id, now = new Date().toISOString()) {
    if (!Array.isArray(records)) throw new Error("Invalid records");

    const batch = String(input.batch || "").trim().toUpperCase();
    const material = String(input.material || "").trim();
    const weightText = String(input.weight ?? "").trim();
    const contaminationText = String(input.contamination ?? "").trim();

    if (!/^RB-\d{3,6}$/.test(batch)) {
      throw new Error("Batch ID must be RB- followed by 3 to 6 digits");
    }

    if (!materials.includes(material)) {
      throw new Error("Invalid material category");
    }

    if (!/^\d+(\.\d{1,2})?$/.test(weightText)) {
      throw new Error("Weight must have up to 2 decimal places");
    }

    const weight = Number(weightText);

    if (!Number.isFinite(weight) || weight < 0.01 || weight > 1000) {
      throw new Error("Weight must be between 0.01 and 1000 kg");
    }

    if (!/^(100|[0-9]{1,2})$/.test(contaminationText)) {
      throw new Error("Contamination must be a whole number from 0 to 100");
    }

    const contamination = Number(contaminationText);

    if (records.some(record => record.batch.toUpperCase() === batch)) {
      throw new Error("Batch ID already exists");
    }

    if (!id || records.some(record => record.id === id)) {
      throw new Error("Invalid or duplicate record ID");
    }

    if (Number.isNaN(Date.parse(now))) {
      throw new Error("Invalid timestamp");
    }

    const weightCents = Math.round(weight * 100);
    const recoverableCents = Math.floor(
      (weightCents * (100 - contamination) + 50) / 100
    );
    const recoverableWeight = recoverableCents / 100;
    const residualWeight = (weightCents - recoverableCents) / 100;

    return [
      ...records,
      {
        id,
        batch,
        material,
        weight,
        contamination,
        recoverableWeight,
        residualWeight,
        status: "pending",
        receivedAt: now
      }
    ];
  }

  function process(records, id, now = new Date().toISOString()) {
    if (!Array.isArray(records) || Number.isNaN(Date.parse(now))) {
      throw new Error("Invalid records or timestamp");
    }

    const record = records.find(item => item.id === id);

    if (!record || record.status !== "pending") {
      throw new Error("Record not found or already processed");
    }

    return records.map(item =>
      item.id === id
        ? { ...item, status: "processed", processedAt: now }
        : item
    );
  }

  function filter(records, status = "all") {
    if (status === "all") return [...records];
    return records.filter(record => record.status === status);
  }

  function totals(records) {
    const total = records.length;
    const pending = records.filter(r => r.status === "pending").length;
    const processed = records.filter(r => r.status === "processed").length;
    const weight = Math.round(
      records.reduce((sum, r) => sum + Number(r.weight), 0) * 100
    ) / 100;

    return { total, pending, processed, weight };
  }

  const EcoSort = { materials, register, process, filter, totals };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = EcoSort;
  }

  root.EcoSort = EcoSort;
})(typeof window !== "undefined" ? window : globalThis);
