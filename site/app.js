(function () {
  "use strict";

  const E = window.EcoSort;
  const $ = id => document.getElementById(id);
  const STORAGE_KEY = "ecosort-batches-v1";

  let records = [];

  try {
    records = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(records)) records = [];
  } catch {
    records = [];
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }

  function showMessage(message, success = false) {
    $("message").textContent = message;
    $("message").style.color = success ? "#287451" : "#b42318";
  }

  function render() {
    const totals = E.totals(records);

    $("total").textContent = totals.total;
    $("pending").textContent = totals.pending;
    $("processed").textContent = totals.processed;
    $("weight").textContent = totals.weight.toFixed(2);

    const visible = E.filter(records, $("filter").value);
    const tbody = $("records");
    tbody.replaceChildren();

    $("empty").hidden = visible.length !== 0;

    visible.forEach(record => {
      const row = document.createElement("tr");

      const batchCell = document.createElement("td");
      batchCell.textContent = `${record.batch} / ${record.material}`;

      const weightCell = document.createElement("td");
      weightCell.textContent = Number(record.weight).toFixed(2);

      const contaminationCell = document.createElement("td");
      contaminationCell.textContent = record.contamination == null
        ? "Not recorded" : `${record.contamination}%`;

      const recoverableCell = document.createElement("td");
      recoverableCell.textContent = record.recoverableWeight == null
        ? "Not recorded" : Number(record.recoverableWeight).toFixed(2);

      const residualCell = document.createElement("td");
      residualCell.textContent = record.residualWeight == null
        ? "Not recorded" : Number(record.residualWeight).toFixed(2);

      const dateCell = document.createElement("td");
      dateCell.textContent = new Date(record.receivedAt).toLocaleString();

      const statusCell = document.createElement("td");
      statusCell.textContent = record.status;

      const actionCell = document.createElement("td");

      if (record.status === "pending") {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Mark processed";
        button.addEventListener("click", () => {
          try {
            records = E.process(records, record.id);
            save();
            render();
            showMessage(`${record.batch} marked as processed.`, true);
          } catch (error) {
            showMessage(error.message);
          }
        });
        actionCell.appendChild(button);
      } else {
        actionCell.textContent = "Completed";
      }

      [batchCell, weightCell, contaminationCell, recoverableCell,
        residualCell, dateCell, statusCell, actionCell]
        .forEach(cell => row.appendChild(cell));

      tbody.appendChild(row);
    });
  }

  E.materials.forEach(material => {
    const option = document.createElement("option");
    option.value = material;
    option.textContent = material;
    $("material").appendChild(option);
  });

  $("batch-form").addEventListener("submit", event => {
    event.preventDefault();

    try {
      records = E.register(records, {
        batch: $("batch").value,
        material: $("material").value,
        weight: $("weight-input").value,
        contamination: $("contamination-input").value
      }, crypto.randomUUID ? crypto.randomUUID() :
        `${Date.now()}-${Math.random()}`);

      save();
      $("batch-form").reset();
      showMessage("Batch registered successfully.", true);
      render();
    } catch (error) {
      showMessage(error.message);
    }
  });

  $("filter").addEventListener("change", render);

  fetch("version.json")
    .then(response => {
      if (!response.ok) throw new Error("Version unavailable");
      return response.json();
    })
    .then(data => {
      $("version").textContent = `${data.version} (${data.commit})`;
    })
    .catch(() => {
      $("version").textContent = "Unavailable";
    });

  render();
})();
