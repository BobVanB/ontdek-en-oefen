function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function runTests() {
  const q = ratedQuestions[0];
  const expected = { laag: [40, 30, 15, 10, 5], midden: [5, 5, 20, 30, 40], hoog: [0, 0, 0, 0, 100] };
  assert(new Set(ratedQuestions.map(question => question.q)).size === ratedQuestions.length, "Dubbele niveauvragen");
  assert(new Set(ratedExtraQuestions.map(question => question.q)).size === ratedExtraQuestions.length, "Dubbele extra niveauvragen");
  assert(questions.every(question => ratedQuestions.some(rated => rated.q === question.q && rated.lesson === question.lesson)), "Een schoolvraag ontbreekt bij de antwoordniveaus");
  assert(questions.every(question => questionVariants.has(question.q)), "Een gewone schoolvraag mist een alternatieve formulering");
  const variantSource = questions[0];
  const originalRandom = Math.random;
  try {
    Math.random = () => 0.75;
    const variedQuestion = varyQuestion(variantSource);
    assert(variedQuestion.q !== variantSource.q && variedQuestion.a !== variantSource.a, "Een vraagvariant moet ook het goede antwoord anders formuleren");
    assert(variedQuestion.originalQuestion === variantSource && variedQuestion.wrong === variantSource.wrong, "Een variant moet bij dezelfde vraag en afleiders blijven horen");
    assert(varyQuestion(variantSource, "hoog") === variantSource, "Hoog gebruikt de aparte verzameling instinkvragen");
  } finally {
    Math.random = originalRandom;
  }
  assert(extraQuestions.every(question => ratedExtraQuestions.some(rated => rated.q === question.q)), "Een extra vraag ontbreekt bij de antwoordniveaus");
  for (const question of extraQuestions) {
    assert(new Set(question.wrong).size === question.wrong.length && !question.wrong.includes(question.a), `${question.q}: ongeldige gemengde antwoorden`);
    const chosen = pickWrongAnswers(question, "gemengd");
    assert(chosen.length === 3 && new Set(chosen).size === 3 && !chosen.includes(question.a), `${question.q}: ongeldige gemengde selectie`);
  }
  for (const question of [...ratedQuestions, ...ratedExtraQuestions]) {
    const wrong = question.wrong.flat();
    assert(question.wrong.length === 5 && question.wrong.every(group => group.length >= 4), `${question.q}: te weinig antwoorden`);
    assert(new Set(wrong).size === wrong.length && !wrong.includes(question.a), `${question.q}: dubbele of juiste antwoorden`);
    for (let star = 0; star < 5; star++) {
      const original = Math.random;
      try {
        const start = difficultyWeights.midden.slice(0, star).reduce((sum, weight) => sum + weight, 0);
        Math.random = () => (start + difficultyWeights.midden[star] / 2) / 100;
        const chosen = pickWrongAnswers(question, "midden");
        assert(chosen.length === 3 && new Set(chosen).size === 3 && chosen.every(answer => question.wrong[star].includes(answer)), `${question.q}: ongeldige selectie uit ster ${star + 1}`);
      } finally {
        Math.random = original;
      }
    }
    const negativeQuestion = ratedQuestions.find(question => question.q === "Wat is géén geschreven bron?");
    assert(negativeQuestion.wrong.flat().every(answer => /\b(brief|boek|dagboek|krant|e-mail)\b/i.test(answer)), "Een afleider bij de vraag over géén geschreven bron is niet duidelijk geschreven");
  }
  for (const level of Object.keys(difficultyWeights)) {
    assert(difficultyWeights[level].join(",") === expected[level].join(","), `${level}: verkeerde kansen`);
    if (level === "hoog") continue;
    let start = 0;
    for (let star = 0; star < 5; star++) {
      const end = start + difficultyWeights[level][star];
      for (const draw of [start + 0.001, end - 0.001]) {
        const original = Math.random;
        try {
          Math.random = () => draw / 100;
          const chosen = pickWrongAnswers(q, level);
          assert(chosen.every(answer => q.wrong[star].includes(answer)), `${level}: verkeerde ster bij ${draw}`);
          assert(new Set(chosen).size === 3, `${level}: dubbele antwoorden`);
        } finally {
          Math.random = original;
        }
      }
      start = end;
    }
    assert(start === 100, `${level}: kansen tellen niet op tot 100`);
  }
  let rejected = false;
  try {
    pickWrongAnswers({ a: "goed", wrong: [["a"], ["b"], ["c"], ["d"], ["e"]] }, "midden");
  } catch (error) {
    rejected = true;
  }
  assert(rejected, "Onvoldoende antwoorden moeten een fout opleveren");
  start("test", [1], 3, "laag", "hoog");
  assert(state.pool.length === hardQuestions.filter(question => question.lesson === 1).length && state.pool.every(question => question.lesson === 1), "Niveau en lessen filteren");
  assert(state.level === "laag" && state.difficulty === "hoog", "Cijfer en antwoordniveau zijn onafhankelijk");
  assert(state.options.length === 4 && new Set(state.options).size === 4 && state.options.includes(state.current.a), "Antwoorden tijdens toets");
  start("practice", [2], 0, "laag", "midden");
  assert(state.pool.length === ratedQuestions.filter(question => question.lesson === 2).length && state.pool.every(question => question.lesson === 2), "Niveau tijdens oefenen");
  assert(questionPool([1], false, "gemengd").every(question => question.lesson === 1), "Extra weetjes mogen niet standaard in een ronde zitten");
  assert(questionPool([], true, "gemengd").length === extraQuestions.length, "Alleen extra weetjes in gemengd");
  assert(questionPool([], true, "hoog").length === hardExtraQuestions.length, "Alleen extra weetjes met hoog niveau");
  for (const question of [...hardQuestions, ...hardExtraQuestions]) {
    assert(question.wrong.length >= 4 && new Set(question.wrong).size === question.wrong.length && !question.wrong.includes(question.a), `${question.q}: ongeldige instinkers`);
    for (let i = 0; i < 10; i++) {
      const selected = pickWrongAnswers(question, "hoog");
      assert(selected.length === 3 && new Set(selected).size === 3 && selected.every(answer => question.wrong.includes(answer)), `${question.q}: hoog gebruikt andere antwoorden`);
    }
  }
  for (const level of ["gemengd", "laag", "midden", "hoog"]) {
    for (const lesson of [1, 2, 3, 4, 5]) {
      for (const extras of [false, true]) {
        const pool = questionPool([lesson], extras, level);
        assert(pool.some(question => question.lesson === lesson), `${level}: les ${lesson} ontbreekt`);
        assert(pool.every(question => question.lesson === lesson || (extras && question.lesson === 6)), `${level}: verkeerde les in selectie`);
        assert(pool.some(question => question.lesson === 6) === extras, `${level}: extra selectie klopt niet`);
      }
    }
  }
  const extraConcepten = [
    "Hoe konden jager-verzamelaars zonder aansteker vuur maken?",
    "Waarvoor konden jager-verzamelaars vuur gebruiken?",
    "Wat maakten jager-verzamelaars bijvoorbeeld van vuursteen?",
    "Wat konden jager-verzamelaars van bot maken?",
    "Wat konden mensen van dierenhuiden maken?",
    "Hoe konden sommige jager-verzamelaars over het water reizen?",
    "Wat konden jager-verzamelaars gebruiken om vis te vangen?",
    "Wat zie je veel op de oude schilderingen in de grot van Lascaux?",
    "Wat is er bijzonder aan Stonehenge?",
    "Wie was Krijn?",
    "Wat hebben mensen gevonden van een heel oud vuur?",
    "Wat wordt er in een archief bewaard?"
  ];
  for (const question of [...extraQuestions, ...ratedExtraQuestions, ...hardExtraQuestions]) {
    assert(!/UNESCO|Rijksmuseum|Nationaal Archief|volgens het museum|hoeveel|welk jaar/i.test(question.q), `${question.q}: bron- of telvraag`);
  }
  const vuurvraag = questionPool([], true, "hoog").find(item => item.q === extraConcepten[0]);
  assert(vuurvraag && vuurvraag.a.includes("vonken") && vuurvraag.why.includes("andere manieren"), "Vuurvraag moet vonken en andere mogelijkheden uitleggen");
  assert(vuurvraag.wrong.every(answer => !/vuurboog/i.test(answer)), "Een vuurboog mag geen fout antwoord op de vuurvraag zijn");
  for (const title of ["Vuur zonder aansteker", "Een steen met een scherpe kant", "Een jas uit de natuur", "Op reis over het water"]) {
    assert(discoveries.some(item => item.title === title && item.dutch.includes("canonvannederland.nl")), `${title}: weetje of bron ontbreekt`);
  }
  for (const text of extraConcepten) {
    for (const level of ["gemengd", "laag", "midden"]) {
      const question = questionPool([], true, level).find(item => item.q === text);
      assert(question, `${text}: ontbreekt bij ${level}`);
      const choices = pickWrongAnswers(question, level);
      assert(choices.length === 3 && new Set(choices).size === 3 && !choices.includes(question.a), `${text}: ongeldige antwoorden bij ${level}`);
    }
  }
  assert(discoveries.some(item => item.title === "Op ontdekking in een museum" && item.dutch.includes("rmo.nl")), "Nederlandse museumbron ontbreekt");
  assert(discoveries.some(item => item.title === "Speuren in een archief" && item.dutch.includes("nationaalarchief.nl")), "Nederlandse archiefbron ontbreekt");
  start("test", [], hardExtraQuestions.length, "laag", "hoog", true);
  assert(state.pool.every(question => question.lesson === 6) && state.options.length === 4, "Toets met alleen extra weetjes");
  state = { screen: "discover" };
  render();
  app.querySelector('[data-action="practice-extra"]').click();
  assert(state.mode === "practice" && state.lessons.length === 0 && state.extras, "Ontdekken moet extra weetjes selecteren");
  assert(app.querySelector('input[name="extras"]').checked && app.querySelectorAll('input[name="lesson"]:checked').length === 0, "Selectie zichtbaar bij oefenen na ontdekken");
  assert(grade(5, 10, "laag") === "6,9" && grade(5, 10, "hoog") === "5,5", "Bestaande cijferberekening behouden");
  document.querySelector("#test-result").textContent = "Alle niveautests geslaagd.";
}

try {
  runTests();
} catch (error) {
  document.querySelector("#test-result").textContent = `Test mislukt: ${error.message}`;
  throw error;
}
