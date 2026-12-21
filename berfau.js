// The five cards, in the order they appear.
// name = the Welsh column in your CSV, english = its English partner column
const FORMS = [
  { name: "cadarnhaol", english: "positive" },
  { name: "negyddol",   english: "negative" },
  { name: "cwestiwn",   english: "question" },
  { name: "ie",         english: "yes" },
  { name: "na",         english: "no" },
];

// Fetch the CSV and turn it into a list of row objects
async function loadRows() {
  const response = await fetch("data/berfau.csv");
  const text = await response.text();
  const result = Papa.parse(text, { header: true, skipEmptyLines: true });
  return result.data;
}

// Add one line to a card, but only if it isn't blank
function addField(card, className, value) {
  if (!value || value.trim() === "") return;
  const p = document.createElement("p");
  p.className = className;
  p.textContent = value.trim();
  card.appendChild(p);
}

// Show one row as a set of cards
function showRow(row) {
  const container = document.getElementById("cards");
  container.innerHTML = "";

  // The context line, e.g. "bod · presennol · 1af unigol"
  const context = [row.berf, row.amser, row.person].filter(Boolean).join(" · ");
  document.getElementById("context").textContent = context;

  for (const form of FORMS) {
    const welsh = row[form.name];
    if (!welsh || welsh.trim() === "") continue;   // no Welsh, no card

    const card = document.createElement("div");
    card.className = "card type-" + form.name;

    addField(card, "math", form.name);
    addField(card, "gair", welsh);
    addField(card, "saesneg", row[form.english]);

    container.appendChild(card);
  }
}

// Pick a random row, avoiding the one we just showed
let allRows = [];
let current = null;

function nextRow() {
  let row;
  do {
    row = allRows[Math.floor(Math.random() * allRows.length)];
  } while (row === current && allRows.length > 1);
  current = row;
  showRow(row);
}

// Switch between showing everything, Welsh only or English only
function setMode(mode) {
  const container = document.getElementById("cards");
  container.classList.remove("mode-all", "mode-welsh", "mode-english");
  container.classList.add("mode-" + mode);

  document.querySelectorAll("#modes button").forEach(button => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
}

document.querySelectorAll("#modes button").forEach(button => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

document.getElementById("next").addEventListener("click", nextRow);

// Start everything off
setMode("all");
loadRows().then(rows => {
  allRows = rows;
  nextRow();
});