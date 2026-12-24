"use strict";
// Mistake journal: one-line traps the learner nearly missed, brought back by
// spaced repetition on the Daily review page. Loaded before app.js; it relies
// on the shared globals defined there (state, persist, rerender, REVIEW_DAYS...).

const trapSource = (id) => examById.get(id)?.title ?? "My own work";

const dueTraps = () => {
  const today = dayKey();
  return state.journal
    .filter((t) => t.due <= today)
    .sort((a, b) => a.due.localeCompare(b.due));
};

/** Save one trap. It first comes back tomorrow. Returns false if not saved. */
function addTrap(text, source) {
  const line = text.replace(/\s+/g, " ").trim().slice(0, MAX_TRAP_LENGTH);
  if (!line) {
    toast("Write the trap in one line first");
    return false;
  }
  if (state.journal.length >= MAX_TRAPS) {
    toast("Your journal is full. Delete a trap you have mastered first.");
    return false;
  }
  const today = dayKey();
  state.journal = state.journal.concat({
    id: "t" + Date.now().toString(36),
    text: line,
    source: examById.has(source) ? source : "",
    added: today,
    box: 1,
    due: addDays(today, 1),
  });
  persist();
  toast("Saved. It comes back in your daily review tomorrow.");
  return true;
}

function reviewTrap(id, remembered) {
  const trap = state.journal.find((t) => t.id === id);
  if (!trap) return;
  trap.box = remembered ? Math.min(trap.box + 1, 5) : 1;
  trap.due = addDays(dayKey(), remembered ? REVIEW_DAYS[trap.box - 1] : 1);
  persist();
}

/** The add-a-trap field. `source` is a trial id, or "" for general work. */
function trapFieldHtml(source) {
  const id = "trap-" + (source || "new");
  return `<label for="${esc(id)}">One trap you nearly missed</label>
    <div class="trap-field"><input type="text" id="${esc(id)}" data-trap="${esc(source)}" maxlength="${MAX_TRAP_LENGTH}" autocomplete="off" placeholder="Example: Check the day AND the date before publishing"><button data-action="add-trap" data-id="${esc(source)}">Add to journal</button></div>`;
}

/** Due traps, shown under the daily review. Empty when nothing is due. */
function trapReviewHtml() {
  const due = dueTraps();
  if (!due.length) return "";
  const trap = due[0];
  return `<section class="card trap-review reveal">
      <p class="kicker">Your traps · ${due.length} due</p>
      <h2>What did you nearly miss?</h2>
      <p>From ${esc(trapSource(trap.source))}, ${esc(trap.added)}. Say it out loud first, then open it.</p>
      ${tl("Sabihin muna nang malakas ang trap bago buksan. Kung hindi mo maalala, ayos lang, babalik ito bukas.")}
      <details><summary>Show my trap</summary>
        <p class="trap-text">${esc(trap.text)}</p>
        <div class="toolbar"><button class="primary" data-action="trap-known" data-id="${esc(trap.id)}">I remembered it</button><button data-action="trap-forgot" data-id="${esc(trap.id)}">I had forgotten</button></div>
      </details>
    </section>`;
}

function journalPage() {
  const traps = [...state.journal].reverse();
  app.innerHTML = `${pageIntro(
    "Mistake journal.",
    "After a trial or a real task, write the one thing you nearly missed. It returns in your daily review until it sticks.",
  )}<section class="card reveal">
      ${trapFieldHtml("")}
      <p class="meta">Do not write client names, passwords, or private details.</p>
      ${tl("Huwag ilagay ang pangalan ng client, password, o pribadong detalye.")}
    </section>
    <section class="card reveal"><h2>Your traps (${traps.length})</h2>
      ${
        traps.length
          ? `<ul class="trap-list">${traps
              .map(
                (t) =>
                  `<li><p class="trap-text">${esc(t.text)}</p><p class="meta">${esc(trapSource(t.source))} · added ${esc(t.added)} · next review ${esc(t.due)}</p><button class="quiet" data-action="delete-trap" data-id="${esc(t.id)}">Delete<span class="sr-only"> this trap: ${esc(t.text)}</span></button></li>`,
              )
              .join("")}</ul>`
          : `<p>No traps yet. Finish a <a href="#exam">mock trial</a> and add your first one.</p>`
      }
    </section>`;
}
