const app = document.querySelector("#app");
const lessonNames = ["", "Jagers & verzamelaars", "De eerste boeren", "Hunebedden", "Schatten van vroeger", "Grottekeningen", "Extra weetjes"];
const difficultyWeights = { laag: [40, 30, 15, 10, 5], midden: [5, 5, 20, 30, 40], hoog: [0, 0, 0, 0, 100] };
let state = { screen: "home" };

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

async function api(path, options) {
  const response = await fetch(path, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || `Fout ${response.status}`);
  return body;
}

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function varyQuestion(question, difficulty = "gemengd") {
  if (difficulty === "hoog") return question;
  const variant = questionVariants.get(question.q);
  if (!variant || Math.random() < 0.5) return question;
  return { ...question, ...variant, originalQuestion: question };
}

function questionRound(pool, difficulty) {
  return shuffle(pool.map(question => varyQuestion(question, difficulty)));
}

function grade(correct, total, level) {
  const exponent = { laag: 0.6, midden: 0.8, hoog: 1 }[level];
  return (1 + 9 * Math.pow(correct / total, exponent)).toFixed(1).replace(".", ",");
}

function pickWrongAnswers(question, difficulty) {
  if (difficulty === "gemengd") return shuffle(question.wrong).slice(0, 3);
  if (difficulty === "hoog") {
    if (question.wrong.length < 4 || new Set(question.wrong).size !== question.wrong.length || question.wrong.includes(question.a)) {
      throw new Error("Deze instinkvraag heeft niet genoeg verschillende foute antwoorden.");
    }
    return shuffle(question.wrong).slice(0, 3);
  }
  const weights = difficultyWeights[difficulty];
  const allWrong = question.wrong.flat();
  if (!weights || question.wrong.length !== 5 || question.wrong.some(group => !Array.isArray(group) || group.length < 4) || new Set(allWrong).size !== allWrong.length || allWrong.includes(question.a)) {
    throw new Error("Deze vraag heeft niet genoeg beoordeelde antwoorden voor het gekozen niveau.");
  }
  const groups = question.wrong.map(group => shuffle(group));
  const chosen = [];
  for (let i = 0; i < 3; i++) {
    let draw = Math.random() * 100;
    let star = 0;
    while (star < weights.length - 1 && draw >= weights[star]) {
      draw -= weights[star++];
    }
    chosen.push(groups[star].pop());
  }
  return chosen;
}

function illustration() {
  return `<svg class="hero-art" viewBox="0 0 520 340" role="img" aria-label="Illustratie van een landschap met een hunebed, heuvels en een zon">
    <circle cx="385" cy="72" r="44" fill="#f3b84b"/>
    <path d="M0 245 Q105 100 231 233 Q335 105 520 235 V340 H0Z" fill="#b9d8b8"/>
    <path d="M0 269 Q121 189 246 267 Q373 170 520 254 V340 H0Z" fill="#789d78"/>
    <path d="M0 296 Q127 251 261 293 T520 284 V340 H0Z" fill="#547d60"/>
    <path d="M127 288 Q133 245 161 228 L192 232 L204 292Z" fill="#777d70"/>
    <path d="M241 293 Q239 248 264 224 L294 232 L310 294Z" fill="#8a8e7d"/>
    <path d="M115 235 Q122 209 159 203 L283 203 Q316 207 321 232 Q294 240 268 237 L150 240 Q124 240 115 235Z" fill="#a2a795"/>
    <path d="M367 274 v-42 m-16 17 16-22 16 22 m-11-8 12-15 12 17" fill="none" stroke="#385d46" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M65 281 v-27 m-11 13 11-16 11 16" fill="none" stroke="#385d46" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M52 91 q9-10 18 0 q9-10 18 0 M111 63 q7-7 14 0 q7-7 14 0" fill="none" stroke="#648c77" stroke-width="3" stroke-linecap="round"/>
    <circle cx="422" cy="285" r="4" fill="#f6d078"/><circle cx="442" cy="302" r="3" fill="#f6d078"/><circle cx="100" cy="310" r="3" fill="#f6d078"/>
  </svg>`;
}

function home() {
  return `<section class="hero wrap">
    <div class="hero-copy"><div class="eyebrow"><span>✦</span> WELKOM, ONTDEKKER!</div>
      <h1>Klaar voor een reis <em>terug in de tijd?</em></h1>
      <p>Ga op avontuur bij de jagers en boeren. Oefen, ontdek en kijk hoeveel je al weet!</p>
      <a class="button primary" href="#modes">Kies je avontuur <span>→</span></a>
      <div class="hero-note"><span>✳</span> Voor nieuwsgierige koppies <span>✳</span></div>
    </div>
    <div class="hero-image"><div class="art-label">JAGERS & BOEREN <span>✦</span> THEMA 5.1</div>${illustration()}<div class="art-caption"><span>↟</span> Heel, héél lang geleden... <span>↟</span></div></div>
  </section>
  <section class="modes-section" id="modes"><div class="wrap">
    <div class="section-heading"><div><div class="eyebrow"><span>✦</span> JOUW AVONTUUR</div><h2>Waar heb je zin in?</h2><p>Kies wat bij je past. Je kunt altijd iets anders proberen.</p></div><span class="heading-doodle" aria-hidden="true">✷</span></div>
    <div class="mode-grid">
      <article class="mode-card practice-card"><div class="card-icon">✏️</div><span class="card-number">01 / OEFENEN</span><h3>Lekker oefenen</h3><p>Probeer vragen uit en leer van de uitleg. Je kunt zo lang doorgaan als je wilt!</p><button class="card-link" data-action="practice">Kies je lessen <span>↗</span></button></article>
      <article class="mode-card test-card"><div class="card-icon">⭐</div><span class="card-number">02 / TOETS</span><h3>Doe een toets</h3><p>Benieuwd wat je al weet? Kies het aantal vragen en ga ervoor.</p><button class="card-link" data-action="setup">Stel je toets in <span>↗</span></button></article>
      <article class="mode-card discover-card"><div class="card-icon">🔍</div><span class="card-number">03 / ONTDEKKEN</span><h3>Ontdek meer</h3><p>Duik dieper in het verleden met verhalen, weetjes en leuke denkvragen.</p><button class="card-link" data-action="discover">Ga op ontdekking <span>↗</span></button></article>
    </div>
    <div class="kind-note"><span>♡</span><p><strong>Onthoud goed:</strong> fouten maken hoort erbij. Van proberen word je steeds slimmer!</p><span>✦</span></div>
    <div class="teacher-entry"><button class="card-link" data-action="teacher">Voor begeleiders: opgeslagen toetsen bekijken ↗</button></div>
  </div></section>`;
}

function setup() {
  const isTest = state.mode === "test";
  return `<section class="inner wrap"><button class="back" data-action="home">← Terug naar het begin</button><div class="setup-layout">
    <div><div class="eyebrow"><span>✦</span> KLAAR VOOR DE START?</div><h1>${isTest ? "Jouw toets," : "Lekker oefenen,"} <em>jouw tempo.</em></h1><p class="lead">${isTest ? "Stel samen met een volwassene je toets in. Neem rustig de tijd, je doet het voor jezelf." : "Kies waarover je wilt oefenen. Je mag zo lang doorgaan als je wilt!"}</p><div class="mini-art">${illustration()}</div></div>
    <form id="setup-form" class="panel"><div class="panel-top">✦ &nbsp; ${isTest ? "TOETS" : "OEFENEN"} INSTELLEN</div>
      ${isTest ? `<label for="student-name">Hoe heet je?</label><input id="student-name" name="studentName" list="known-names" maxlength="60" required autocomplete="off" value="${escapeHtml(state.name || "")}" placeholder="Vul je naam in"><datalist id="known-names"></datalist><p class="help" id="names-status" role="status">Eerdere namen ophalen…</p>` : ""}
      <fieldset class="lesson-picker"><legend>Waarover wil je vragen?</legend><p>Kies één of meer lessen of extra weetjes.</p>
        ${lessonNames.slice(1, 6).map((name, i) => `<label class="lesson-option"><input type="checkbox" name="lesson" value="${i + 1}" ${state.lessons.includes(i + 1) ? "checked" : ""}><span>Les ${i + 1} · ${name}</span></label>`).join("")}
        <label class="lesson-option extra-option"><input type="checkbox" name="extras" ${state.extras ? "checked" : ""}><span>Extra weetjes · niet voor school</span></label>
      </fieldset>
      <label for="difficulty">Hoe lastig mogen de antwoorden zijn?</label>
      <select id="difficulty" name="difficulty"><option value="gemengd" ${state.difficulty === "gemengd" ? "selected" : ""}>Gemengd · bestaande vragen</option><option value="laag" ${state.difficulty === "laag" ? "selected" : ""}>Laag · vaker grappig</option><option value="midden" ${state.difficulty === "midden" ? "selected" : ""}>Midden · minder gekke antwoorden</option><option value="hoog" ${state.difficulty === "hoog" ? "selected" : ""}>Hoog · alleen instinkers</option></select>
      <p class="help">Hoog gebruikt een kleinere, speciaal nagekeken verzameling instinkvragen. Het antwoordniveau staat los van de beoordeling van het cijfer. Extra weetjes horen niet bij de schoolstof.</p>
      <p class="lesson-count" id="lesson-count" role="status"></p>
      ${isTest ? `<label for="count">Hoeveel vragen wil je?</label><select id="count" name="count"></select>
      <label for="level">Hoe rekenen we het cijfer?</label><select id="level" name="level"><option value="laag" ${!state.level || state.level === "laag" ? "selected" : ""}>Laag · lekker mild</option><option value="midden" ${state.level === "midden" ? "selected" : ""}>Midden · een beetje milder</option><option value="hoog" ${state.level === "hoog" ? "selected" : ""}>Hoog · streng</option></select>
      <p class="help">De vragen blijven hetzelfde. Laag geeft sneller een hoger cijfer; hoog rekent het strengst. Je ziet altijd hoeveel vragen je goed hebt.</p>` : ""}
      <button class="button primary full" type="submit">${isTest ? "Bekijk de starttips" : "Start met oefenen"} <span>→</span></button>
    </form></div></section>`;
}

function questionPool(lessons, extras, difficulty) {
  const bank = difficulty === "gemengd" ? questions : difficulty === "hoog" ? hardQuestions : ratedQuestions;
  const extraBank = difficulty === "gemengd" ? extraQuestions : difficulty === "hoog" ? hardExtraQuestions : ratedExtraQuestions;
  return [...bank.filter(question => lessons.includes(question.lesson)), ...(extras ? extraBank : [])];
}

function updateSetup() {
  const form = app.querySelector("#setup-form");
  const lessons = [...form.querySelectorAll('input[name="lesson"]:checked')].map(input => Number(input.value));
  const available = questionPool(lessons, form.elements.extras.checked, form.elements.difficulty.value).length;
  app.querySelector("#lesson-count").textContent = available ? `${available} verschillende vragen beschikbaar.` : "Kies eerst een les of de extra weetjes.";
  form.querySelector('button[type="submit"]').disabled = available === 0;
  const count = form.querySelector("#count");
  if (count) {
    const previous = Number(count.value) || state.count || 10;
    const choices = [5, 10, 15, 20, 30, 40].filter(value => value <= available);
    if (available && !choices.includes(available)) choices.push(available);
    choices.sort((a, b) => a - b);
    count.innerHTML = choices.map(value => `<option value="${value}">${value} vragen</option>`).join("");
    if (choices.length) count.value = String(choices.includes(previous) ? previous : Math.min(...choices.filter(value => value >= previous), choices[choices.length - 1]));
    count.disabled = !available;
  }
}

function start(mode, lessons, count = 0, level = "laag", difficulty = "gemengd", extras = false, name = "") {
  if (difficulty !== "gemengd" && !difficultyWeights[difficulty]) throw new Error("Onbekend antwoordniveau.");
  const pool = questionPool(lessons, extras, difficulty);
  if (!pool.length || (mode === "test" && (count < 1 || count > pool.length))) {
    throw new Error("Kies lessen met genoeg vragen om te starten.");
  }
  state = { screen: "quiz", mode, lessons, extras, pool, count, level, difficulty, name, testId: mode === "test" ? crypto.randomUUID() : null, queue: questionRound(pool, difficulty), index: 0, answered: 0, correct: 0, records: [], selected: null, checked: false };
  nextQuestion();
}

function preparation() {
  return `<section class="inner wrap"><button class="back" data-action="setup">← Terug naar instellingen</button>
    <div class="prepare-header"><div class="eyebrow">✦ &nbsp; EVEN KLAARMAKEN</div><h1>Rustig beginnen, <em>${escapeHtml(state.name)}.</em></h1>
    <p>Je hoeft niet snel te zijn. Maak het jezelf fijn en probeer gewoon je best te doen.</p></div>
    <div class="tips-grid">
      <article class="tip-card"><span aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="#316a50" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="27" cy="12" r="6" fill="#e9b285" stroke="none"/><path d="M27 21v14h15M27 35l-8 9v9m23-18v18M15 54h9m14 0h9M15 22v18h25"/></svg></span><h2>Zit lekker</h2><p>Ga fijn en stevig zitten, met je voeten op de grond.</p></article>
      <article class="tip-card"><span aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="#316a50" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M13 30h18l13-10v24L31 34H13z"/><path d="M50 24l9 15M59 24l-9 15" stroke="#d6875a"/></svg></span><h2>Maak het rustig</h2><p>Leg spullen die je afleiden even opzij. Vraag gerust om een rustige plek.</p></article>
      <article class="tip-card"><span aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="#316a50" stroke-width="4" stroke-linecap="round"><path d="M9 22h34c11 0 11-13 3-13-4 0-6 2-7 5M8 32h45M10 42h27c10 0 10 13 3 13-4 0-6-2-7-5"/></svg></span><h2>Adem rustig</h2><p>Adem eens rustig in en uit. Je mag even nadenken.</p></article>
      <article class="tip-card"><span aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="#316a50" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16c10-4 19-2 25 3 6-5 15-7 25-3v32c-10-4-19-2-25 3-6-5-15-7-25-3zM32 19v32M13 25h12m-12 8h12m14-8h12m-12 8h12"/></svg></span><h2>Lees goed</h2><p>Lees de vraag én alle antwoorden rustig. Kijk goed naar kleine verschillen.</p></article>
    </div><div class="prepare-start"><p>Een foutje maken mag. Daar leer je van! ✨</p><button class="button primary" data-action="begin-test">Begin met de toets <span>→</span></button></div></section>`;
}

function nextQuestion() {
  if (state.index === state.queue.length) {
    const previous = state.current;
    state.queue = questionRound(state.pool, state.difficulty);
    if (state.queue.length > 1 && (state.queue[0].originalQuestion || state.queue[0]) === (previous.originalQuestion || previous)) {
      [state.queue[0], state.queue[1]] = [state.queue[1], state.queue[0]];
    }
    state.index = 0;
  }
  state.current = state.queue[state.index++];
  state.options = shuffle([state.current.a, ...pickWrongAnswers(state.current, state.difficulty)]);
  state.selected = null;
  state.checked = false;
  render();
}

function quiz() {
  const { current, mode, answered, count, selected, checked, options } = state;
  const isTest = mode === "test";
  const position = answered + (checked ? 0 : 1);
  const progress = isTest ? Math.round((answered / count) * 100) : null;
  return `<section class="quiz-wrap wrap">
    <div class="quiz-top"><button class="back" data-action="home">← Stoppen</button><span class="quiz-label">${isTest ? "✦ &nbsp; TOETS" : "✦ &nbsp; OEFENEN"}</span><span class="counter">${isTest ? `Vraag ${position} van ${count}` : `Vraag ${position}`}</span></div>
    ${state.confirmingStop ? `<section class="stop-choice" aria-labelledby="stop-title"><div class="stop-icon" aria-hidden="true">🌿</div><div><h2 id="stop-title">Even stoppen?</h2><p>Je kunt altijd weer een nieuw avontuur beginnen. Als je nu stopt, bewaren we de antwoorden van deze ronde niet.</p><div class="stop-actions"><button class="button primary" id="continue-quiz" data-action="continue">Ik ga verder <span>→</span></button><button class="button secondary" data-action="leave">Naar het begin</button></div></div></section>` : ""}
    ${isTest ? `<div class="progress" role="progressbar" aria-label="Voortgang toets" aria-valuemin="0" aria-valuemax="${count}" aria-valuenow="${answered}"><span style="width:${progress}%"></span></div>` : ""}
    <div class="question-layout"><div class="question-intro"><div class="eyebrow"><span>✦</span> ${current.lesson === 6 ? "EXTRA WEETJE" : `LES ${current.lesson}`}</div><h1>Even <em>nadenken...</em></h1><p>Lees rustig en kies het antwoord dat volgens jou klopt.</p><div class="question-decoration" aria-hidden="true">✳<br><span>✦</span></div></div>
    <div class="panel question-panel"><div class="question-meta"><span>${lessonNames[current.lesson]}</span><span>${isTest ? "TOETS" : "OEFENEN"}</span></div><h2>${current.q}</h2>
    <div class="options" role="group" aria-label="Kies een antwoord">${options.map((option, i) => {
      const classes = ["option", selected === option ? "selected" : "", checked && option === current.a ? "correct" : "", checked && selected === option && selected !== current.a ? "incorrect" : ""].join(" ");
      return `<button type="button" class="${classes}" aria-pressed="${selected === option}" data-action="select" data-index="${i}" ${checked ? "disabled" : ""}><span class="option-letter">${String.fromCharCode(65 + i)}</span><span>${option}</span></button>`;
    }).join("")}</div>
    ${checked ? `<div class="feedback ${selected === current.a ? "feedback-good" : ""}" role="status"><strong>${selected === current.a ? "Goed gedaan! ✨" : "Goed geprobeerd! 🌱"}</strong><p>${selected === current.a ? "" : `Het goede antwoord is: ${current.a}. `}${current.why}</p></div><button class="button primary full" data-action="next">Volgende vraag <span>→</span></button>` : `<button class="button primary full" data-action="submit" ${selected === null ? "disabled" : ""}>${isTest ? (position === count ? "Rond de toets af" : "Volgende vraag") : "Kijk mijn antwoord na"} <span>→</span></button>`}
    </div></div></section>`;
}

function results() {
  const { correct, count, level, records } = state;
  const saving = state.saveStatus === "saving";
  const status = saving ? "Je toets wordt opgeslagen…" : state.saveStatus === "saved" ? "Je toets is opgeslagen. Je kunt hem later samen terugkijken." : `Opslaan is niet gelukt: ${escapeHtml(state.saveError)}. Probeer het opnieuw voordat je weggaat.`;
  return `<section class="inner wrap result-wrap"><div class="result-header"><div class="result-star">✦</div><div class="eyebrow"><span>✦</span> TOETS AFGEROND</div><h1>Wat knap dat je <em>het hebt geprobeerd!</em></h1><p>Elke vraag is een stapje verder. Kijk maar eens wat je al weet!</p></div>
    <div class="result-stats"><div><strong>${correct}<small> / ${count}</small></strong><span>vragen goed</span></div><div><strong>${grade(correct, count, level)}</strong><span>jouw oefencijfer · ${level}</span></div></div>
    <div class="save-status" role="status">${status} ${state.saveStatus === "error" ? '<button class="card-link" data-action="retry-save">Opnieuw opslaan</button>' : ""}</div>
    ${state.unsavedAction ? `<section class="stop-choice"><div><h2>De toets is nog niet opgeslagen</h2><p>Als je nu weggaat, kun je deze antwoorden later niet terugkijken.</p><div class="stop-actions"><button class="button primary" data-action="stay-unsaved">Hier blijven</button><button class="button secondary" data-action="leave-unsaved">Toch verder zonder opslaan</button></div></div></section>` : ""}
    <div class="result-actions"><button class="button primary" data-action="setup" ${saving ? "disabled" : ""}>Nog een toets <span>→</span></button><button class="button secondary" data-action="practice" ${saving ? "disabled" : ""}>Verder oefenen <span>↗</span></button><button class="button text-button" data-action="home" ${saving ? "disabled" : ""}>Naar het begin</button></div>
    <div class="review-heading"><div class="eyebrow"><span>✦</span> SAMEN TERUGKIJKEN</div><h2>Hier leer je van</h2><p>Bekijk de antwoorden nog eens op je gemak.</p></div>
    ${reviewList(records)}</section>`;
}

function reviewList(records) {
  return `<div class="review-list">${records.map((record, i) => `<article class="review-item"><div class="review-status ${record.chosen === record.question.a ? "yes" : ""}">${record.chosen === record.question.a ? "✓" : "↗"}</div><div><span class="card-number">VRAAG ${i + 1} · ${record.question.lesson === 6 ? "EXTRA WEETJE" : `LES ${record.question.lesson}`}</span><h3>${escapeHtml(record.question.q)}</h3><p>Gekozen: ${escapeHtml(record.chosen)}</p>${record.chosen !== record.question.a ? `<p>Goede antwoord: <strong>${escapeHtml(record.question.a)}</strong></p>` : ""}<p class="review-why">${escapeHtml(record.question.why)}</p>${record.options ? `<details><summary>Alle getoonde antwoorden</summary><ul>${record.options.map(option => `<li>${escapeHtml(option)}</li>`).join("")}</ul></details>` : ""}</div></article>`).join("")}</div>`;
}

function teacher() {
  if (state.loading) return `<section class="inner wrap"><button class="back" data-action="home">← Terug naar het begin</button><p role="status">Toetsen ophalen…</p></section>`;
  if (state.error) return `<section class="inner wrap"><button class="back" data-action="home">← Terug naar het begin</button><div class="panel"><p role="alert">Toetsen ophalen is niet gelukt: ${escapeHtml(state.error)}</p><button class="button secondary" data-action="teacher">Opnieuw proberen</button></div></section>`;
  const names = [...new Set(state.tests.map(test => test.name))];
  const visible = state.tests.map((test, index) => ({ test, index })).filter(({ test }) => !state.filter || test.name === state.filter);
  return `<section class="inner wrap"><button class="back" data-action="home">← Terug naar het begin</button><div class="teacher-header"><div class="eyebrow">✦ &nbsp; VOOR BEGELEIDERS</div><h1>Samen <em>terugkijken.</em></h1><p>Afgeronde toetsen op dit apparaat. Deze pagina heeft geen apart wachtwoord.</p></div>
    <div class="panel"><label for="teacher-filter">Bekijk toetsen van</label><select id="teacher-filter"><option value="">Iedereen</option>${names.map(name => `<option value="${escapeHtml(name)}" ${state.filter === name ? "selected" : ""}>${escapeHtml(name)}</option>`).join("")}</select>
    ${visible.length ? `<div class="teacher-list">${visible.map(({ test, index }) => `<article class="teacher-row"><div><strong>${escapeHtml(test.name)}</strong><p>${escapeHtml(formatDate(test.completed_at))} · ${test.correct}/${test.total} goed · cijfer ${grade(test.correct, test.total, test.level)}</p><small>Antwoorden: ${escapeHtml(test.difficulty)} · Beoordeling: ${escapeHtml(test.level)}</small></div><button class="button secondary" data-action="view-test" data-index="${index}">Bekijk toets →</button></article>`).join("")}</div>` : '<p class="help">Nog geen opgeslagen toetsen voor deze keuze.</p>'}</div></section>`;
}

function formatDate(value) {
  return new Date(value).toLocaleString("nl-NL", { dateStyle: "medium", timeStyle: "short" });
}

function teacherDetail() {
  const test = state.test;
  return `<section class="inner wrap result-wrap"><button class="back" data-action="teacher">← Terug naar overzicht</button>
    <div class="teacher-header"><div class="eyebrow">✦ &nbsp; SAMEN TERUGKIJKEN</div><h1>Toets van <em>${escapeHtml(test.name)}</em></h1><p>${escapeHtml(formatDate(test.completed_at))} · Antwoorden: ${escapeHtml(test.difficulty)} · Beoordeling: ${escapeHtml(test.level)}</p></div>
    <div class="result-stats"><div><strong>${test.correct}<small> / ${test.total}</small></strong><span>vragen goed</span></div><div><strong>${grade(test.correct, test.total, test.level)}</strong><span>oefencijfer</span></div></div>
    ${state.error ? `<p role="alert" class="save-status">Verwijderen is niet gelukt: ${escapeHtml(state.error)}</p>` : ""}
    <div class="teacher-delete">${state.confirmDelete ? `<p>Deze toets definitief verwijderen?</p><button class="button secondary" data-action="cancel-delete" ${state.deleting ? "disabled" : ""}>Bewaren</button> <button class="button danger" data-action="delete-test" ${state.deleting ? "disabled" : ""}>${state.deleting ? "Bezig…" : "Ja, verwijder deze toets"}</button>` : '<button class="button text-button" data-action="confirm-delete">Deze toets verwijderen</button>'}</div>
    ${reviewList(test.records)}</section>`;
}

async function loadNames(setupState) {
  try {
    const names = await api("/api/names");
    if (state !== setupState) return;
    const list = app.querySelector("#known-names");
    names.forEach(name => {
      const option = document.createElement("option");
      option.value = name;
      list.append(option);
    });
    app.querySelector("#names-status").textContent = names.length ? "Je kunt ook een eerder gebruikte naam kiezen." : "Je naam wordt bij je toets bewaard.";
  } catch (error) {
    if (state === setupState) app.querySelector("#names-status").textContent = `Eerdere namen ophalen is niet gelukt: ${error.message}`;
  }
}

async function saveResult(resultState) {
  resultState.saveStatus = "saving";
  resultState.unsavedAction = null;
  render();
  try {
    const body = JSON.stringify({ id: resultState.testId, name: resultState.name, level: resultState.level, difficulty: resultState.difficulty, records: resultState.records });
    await api("/api/tests", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body, keepalive: new Blob([body]).size <= 60000
    });
    resultState.saveStatus = "saved";
  } catch (error) {
    resultState.saveStatus = "error";
    resultState.saveError = error.message;
  }
  if (state === resultState) render();
}

async function loadTeacher() {
  const teacherState = { screen: "teacher", loading: true };
  state = teacherState;
  render();
  try {
    teacherState.tests = await api("/api/tests");
  } catch (error) {
    teacherState.error = error.message;
  }
  teacherState.loading = false;
  if (state === teacherState) render();
}

async function openSavedTest(test) {
  const teacherState = state;
  teacherState.loading = true;
  render();
  try {
    const detail = await api(`/api/tests/${encodeURIComponent(test.id)}`);
    if (state === teacherState) {
      state = { screen: "teacherDetail", test: detail };
      render();
    }
  } catch (error) {
    teacherState.error = error.message;
    teacherState.loading = false;
    if (state === teacherState) render();
  }
}

async function deleteSavedTest(detailState) {
  detailState.deleting = true;
  detailState.error = null;
  render();
  try {
    await api(`/api/tests/${encodeURIComponent(detailState.test.id)}`, { method: "DELETE" });
    if (state === detailState) await loadTeacher();
  } catch (error) {
    detailState.deleting = false;
    detailState.error = error.message;
    if (state === detailState) render();
  }
}

function discover() {
  return `<section class="inner wrap"><button class="back" data-action="home">← Terug naar het begin</button><div class="discover-header"><div><div class="eyebrow"><span>✦</span> VOOR NIEUWSGIERIGE ONTDEKKERS</div><h1>Er valt nog zoveel <em>te ontdekken!</em></h1><p class="lead">Reis mee langs bijzondere verhalen uit de prehistorie. Wat vind jij het meest verrassend?</p></div><div class="discover-blob" aria-hidden="true">🔎<span>✦</span></div></div>
    <div class="discovery-grid">${discoveries.map(item => `<article class="discovery-card"><div class="discovery-icon" aria-hidden="true">${item.icon}</div><div class="discovery-body"><span class="card-number">${item.tag}</span><h2>${item.title}</h2><p>${item.text}</p><div class="think"><strong>💭 Denk eens na</strong><br>${item.prompt}</div>${item.dutch ? `<a class="source" href="${item.dutch}" target="_blank" rel="noopener noreferrer">${item.dutchLabel} ↗</a>` : ""}${item.source ? `<details class="other-source"><summary>Bron voor volwassenen (Engels)</summary><a class="source" href="${item.source}" target="_blank" rel="noopener noreferrer">UNESCO ↗</a></details>` : ""}</div></article>`).join("")}</div>
    <div class="discover-end"><p>Benieuwd wat je hebt onthouden van de extra weetjes?</p><button class="button primary" data-action="practice-extra">Oefen de extra weetjes <span>→</span></button></div></section>`;
}

function render() {
  const screens = { home, setup, preparation, quiz, results, discover, teacher, teacherDetail };
  app.innerHTML = screens[state.screen]();
  if (state.screen === "setup") updateSetup();
}

function goHome() {
  if (state.screen === "results" && state.saveStatus === "saving") return;
  if (state.screen === "results" && state.saveStatus === "error") {
    state.unsavedAction = "home";
    render();
    return;
  }
  if (state.screen === "quiz") {
    state.confirmingStop = true;
    render();
    app.querySelector("#continue-quiz").focus();
    return;
  }
  showHome();
}

function showHome() {
  state = { screen: "home" };
  render();
  window.scrollTo(0, 0);
}

function continueQuiz() {
  state.confirmingStop = false;
  render();
  app.querySelector('[data-action="home"]').focus();
}

app.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "stay-unsaved") { state.unsavedAction = null; render(); return; }
  if (action === "leave-unsaved") {
    const pending = state.unsavedAction;
    state.saveStatus = "abandoned";
    state.unsavedAction = null;
    if (pending === "home") return showHome();
    return app.querySelector(`[data-action="${pending}"]`).click();
  }
  if (state.screen === "results" && state.saveStatus === "error" && ["setup", "practice"].includes(action)) {
    state.unsavedAction = action;
    render();
    return;
  }
  if (action === "home") return goHome();
  if (action === "continue") return continueQuiz();
  if (action === "leave") return showHome();
  if (action === "teacher") return loadTeacher();
  if (action === "view-test") return openSavedTest(state.tests[Number(button.dataset.index)]);
  if (action === "confirm-delete") { state.confirmDelete = true; render(); return; }
  if (action === "cancel-delete") { state.confirmDelete = false; state.error = null; render(); return; }
  if (action === "delete-test") return deleteSavedTest(state);
  if (action === "retry-save") return saveResult(state);
  if (action === "begin-test") {
    start("test", state.lessons, state.count, state.level, state.difficulty, state.extras, state.name);
    window.scrollTo(0, 0);
    return;
  }
  if (action === "setup" || action === "practice" || action === "practice-extra") {
    state = { screen: "setup", mode: action === "setup" ? "test" : "practice", lessons: action === "practice-extra" ? [] : state.lessons || lessonNames.slice(1, 6).map((_, i) => i + 1), extras: action === "practice-extra" || state.extras || false, difficulty: state.difficulty || "gemengd", name: state.name || "", count: state.count, level: state.level };
    render();
    if (state.mode === "test") loadNames(state);
    window.scrollTo(0, 0);
  } else if (action === "discover") {
    state = { screen: "discover" };
    render();
    window.scrollTo(0, 0);
  } else if (action === "select" && !state.checked) {
    state.confirmingStop = false;
    state.selected = state.options[Number(button.dataset.index)];
    render();
    app.querySelector(`[data-index="${button.dataset.index}"]`).focus();
  } else if (action === "submit" && state.selected !== null && !state.checked) {
    state.confirmingStop = false;
    state.answered++;
    if (state.selected === state.current.a) state.correct++;
    if (state.mode === "test") {
      const { lesson, q, a, why } = state.current;
      state.records.push({ question: { lesson, q, a, why }, chosen: state.selected, options: [...state.options] });
    }
    if (state.mode === "practice") {
      state.checked = true;
      render();
    } else if (state.answered === state.count) {
      state.screen = "results";
      saveResult(state);
      window.scrollTo(0, 0);
    } else {
      nextQuestion();
    }
  } else if (action === "next") {
    state.confirmingStop = false;
    nextQuestion();
  }
});

app.addEventListener("submit", event => {
  if (event.target.id !== "setup-form") return;
  event.preventDefault();
  const form = new FormData(event.target);
  const lessons = form.getAll("lesson").map(Number);
  if (state.mode === "test") {
    const name = form.get("studentName").trim();
    const nameInput = event.target.elements.studentName;
    if (!name) {
      nameInput.setCustomValidity("Vul je naam in.");
      nameInput.reportValidity();
      return;
    }
    state = { screen: "preparation", mode: "test", name, lessons, count: Number(form.get("count")), level: form.get("level"), difficulty: form.get("difficulty"), extras: form.has("extras") };
    render();
  } else {
    start("practice", lessons, 0, "laag", form.get("difficulty"), form.has("extras"));
  }
  window.scrollTo(0, 0);
});

app.addEventListener("change", event => {
  if (event.target.name === "lesson" || event.target.name === "extras" || event.target.name === "difficulty") updateSetup();
  if (event.target.id === "teacher-filter") { state.filter = event.target.value; render(); }
});

app.addEventListener("input", event => {
  if (event.target.name === "studentName") event.target.setCustomValidity("");
});

app.addEventListener("keydown", event => {
  if (event.key === "Escape" && state.screen === "quiz" && state.confirmingStop) {
    event.preventDefault();
    continueQuiz();
  }
});

document.querySelector(".brand").addEventListener("click", event => {
  event.preventDefault();
  goHome();
});

render();
