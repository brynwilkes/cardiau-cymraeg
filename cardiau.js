// Fetch the CSV file and turn it into a list of word objects
async function loadWords() {
  const response = await fetch("data/geiriau.csv");
  const text = await response.text();
  const result = Papa.parse(text, { header: true, skipEmptyLines: true });
  return result.data;
}

// Add one line (e.g. the Welsh word) to a card, but only if it isn't blank
function addField(card, className, value) {
  if (!value || value.trim() === "") return;
  const p = document.createElement("p");
  p.className = className;
  p.textContent = value.trim();
  card.appendChild(p);
}

// Build a card for each word and put it on the page
function showCards(words) {
  const container = document.getElementById("cards");
  container.innerHTML = "";

  for (const word of words) {
    const card = document.createElement("div");
    card.className = "card";

    // Label the card with its word type, and gender if it has one
    const type = (word.math || "").trim().toLowerCase();
    const gender = (word.rhyw || "").trim().toLowerCase();
    if (type) card.classList.add("type-" + type);
    if (gender) card.classList.add("gender-" + gender);

    addField(card, "math", word.math);
    addField(card, "saesneg", word.saesneg);
    addField(card, "gair", word.gair);
    addField(card, "lluosog", word.lluosog);
    // The rhyw line is gone: the card's colour shows the gender instead

    container.appendChild(card);
  }
}

// Start everything off
// Pick a number of items at random, without repeats
function pickRandom(list, count) {
  const copy = [...list];             // work on a copy so the original list stays intact
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];   // swap two items
  }
  return copy.slice(0, count);        // take the first ten
}

// Start everything off
let allWords = [];

function newSet() {
  showCards(pickRandom(allWords, 10));
}

loadWords().then(words => {
  allWords = words;
  newSet();
});

document.getElementById("new-set").addEventListener("click", newSet);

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

setMode("all");