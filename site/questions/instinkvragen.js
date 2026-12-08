// Hoog gebruikt alleen vragen waarvan deze bijna-goede afleiders zijn nagekeken.
const instinkSchool = [
  ["Wat betekent prehistorie volgens de woordenlijst?", [
    "De tijd waarin mensen al brieven schreven, maar nog geen boeken",
    "De tijd waarin mensen al dagboeken schreven, maar nog geen kranten",
    "De tijd waarin mensen alleen hun namen opschreven",
    "De tijd waarin mensen alleen op stenen schreven"
  ]],
  ["Welke drie manieren om voedsel te vinden noemt het leerblad bij jager-verzamelaars?", [
    "Door alleen te jagen en te vissen",
    "Door alleen te vissen en te verzamelen",
    "Door alleen te jagen en te verzamelen",
    "Door te jagen, vee te fokken en te verzamelen"
  ]],
  ["Hoe vaak verhuisden jager-verzamelaars volgens het leerblad?", [
    "Een paar keer per maand", "Een paar keer per week",
    "Eén keer per jaar", "Twee keer per maand"
  ]],
  ["Hoe woonden jager-verzamelaars volgens het leerblad?", [
    "Ze volgden de kuddes, maar verhuisden nooit met hun hutten",
    "Ze volgden de kuddes, maar verhuisden met hun hutten maar één keer in hun leven",
    "Ze bleven altijd op één plek en volgden nooit een kudde",
    "Ze bleven in een vast dorp en verhuisden niet met hun hutten"
  ]],
  ["Wat betekent landbouw volgens de woordenlijst?", [
    "Het houden en fokken van vee op een boerderij",
    "Het zoeken van wilde vruchten zonder ze te telen",
    "Het telen van planten die niet eetbaar zijn",
    "Het vangen van wilde dieren om te eten"
  ]],
  ["Welk tijdbereik noemt het leerblad voor het ontstaan van landbouw in het Midden-Oosten?", [
    "Ongeveer 6.000 tot 9.000 jaar geleden", "Ongeveer 8.000 tot 11.000 jaar geleden",
    "Ongeveer 5.000 tot 8.000 jaar geleden", "Ongeveer 9.000 tot 12.000 jaar geleden"
  ]],
  ["Wat is het verschil tussen landbouw en veeteelt?", [
    "Bij landbouw houd je dieren; bij veeteelt teel je gewassen",
    "Bij landbouw fok je vee; bij veeteelt verbouw je eetbare planten",
    "Bij landbouw houd je koeien; bij veeteelt zaai je graan",
    "Bij landbouw verzorg je vee; bij veeteelt teel je voedselgewassen"
  ]],
  ["Wie bouwden de hunebedden volgens het leerblad?", [
    "Jager-verzamelaars in de prehistorie",
    "Boeren in de middeleeuwen",
    "Boeren in de Romeinse tijd",
    "Middeleeuwse ridders"
  ]],
  ["Hoe kwamen de grote stenen voor hunebedden naar ons land?", [
    "Ze werden door rivieren meegevoerd",
    "Ze werden door de wind meegevoerd",
    "Boeren brachten ze met boten naar Nederland",
    "Boeren maakten ze ter plekke van zand"
  ]],
  ["Wat is een hunebed?", [
    "Een stenen woonhuis voor levende mensen",
    "Een stenen stal voor levend vee",
    "Een stenen ruimte om eten in te bewaren",
    "Een stenen werkplaats voor potten"
  ]],
  ["Wat zijn bronnen volgens het leerblad?", [
    "Alleen geschreven overblijfselen, zoals brieven",
    "Alleen oude voorwerpen, zoals potten",
    "Alleen oude boeken, geen brieven of voorwerpen",
    "Alleen oude potten, geen teksten of gereedschappen"
  ]],
  ["Wat doet een archeoloog volgens de woordenlijst?", [
    "Oude voorwerpen opgraven, maar niet onderzoeken of beschrijven",
    "Oude voorwerpen onderzoeken, maar nooit beschrijven",
    "Oude voorwerpen beschrijven, maar niet onderzoeken",
    "Nieuwe voorwerpen onderzoeken in plaats van oude"
  ]],
  ["Welk voorbeeld is een geschreven bron?", [
    "Een oude kleipot zonder tekst", "Een stenen bijl zonder opschrift",
    "Een oud beeldje zonder tekst", "Een oude ketting zonder schrift"
  ]],
  ["Wat is géén geschreven bron?", [
    "Een oude brief met geschreven tekst", "Een oud dagboek met geschreven tekst",
    "Een oude krant met geschreven artikelen", "Een oud boek met geschreven verhalen"
  ]],
  ["Waarom zijn er geen geschreven bronnen uit de prehistorie?", [
    "Omdat mensen wel brieven schreven, maar nog geen boeken",
    "Omdat mensen wel dagboeken schreven, maar nog geen brieven",
    "Omdat mensen alleen hun namen opschreven",
    "Omdat mensen alleen op stenen schreven"
  ]],
  ["Wat is een grottekening volgens de woordenlijst?", [
    "Een tekening op een aardewerken pot",
    "Een geschreven brief die in een grot ligt",
    "Een beeldje van klei dat in een grot ligt",
    "Een tekening op een stuk papier buiten een grot"
  ]],
  ["Hoe maakten prehistorische kunstenaars bijvoorbeeld hun kunst?", [
    "Alleen door te krassen, nooit door te schilderen",
    "Alleen door te schilderen, nooit door te krassen",
    "Alleen door beeldjes te maken, nooit door te krassen of te schilderen",
    "Alleen door te krassen en te tekenen, nooit door te schilderen"
  ]]
];

const instinkExtra = [
  "Hoe konden jager-verzamelaars zonder aansteker vuur maken?",
  "Wat zie je veel op de oude schilderingen in de grot van Lascaux?",
  "In welk land ligt de grot van Lascaux?",
  "Wat is er bijzonder aan Stonehenge?",
  "Wat vonden onderzoekers op de oude plek Kernavė?",
  "Waarom noemen we een vrouw van heel lang geleden Trijntje?",
  "Weten we hoe Trijntje echt heette?",
  "Waarom heet een trechterbeker zo?",
  "Waarvoor konden hunebedbouwers hun potten gebruiken?",
  "Wie was Krijn?",
  "Zijn er geschreven stukken uit de prehistorie?"
].map(vraag => {
  const origineel = ratedExtraQuestions.find(item => item.q === vraag);
  if (!origineel) throw new Error(`Instinkvraag niet gevonden: ${vraag}`);
  return [vraag, origineel.wrong[4]];
});

function maakInstinkvragen(bron, gegevens) {
  return gegevens.map(([vraag, antwoorden]) => {
    const origineel = bron.find(item => item.q === vraag);
    if (!origineel || antwoorden.length < 4 || new Set(antwoorden).size !== antwoorden.length || antwoorden.includes(origineel.a)) {
      throw new Error(`Ongeldige instinkvraag: ${vraag}`);
    }
    return { ...origineel, wrong: antwoorden };
  });
}

const hardQuestions = maakInstinkvragen(ratedQuestions, instinkSchool);
const hardExtraQuestions = maakInstinkvragen(ratedExtraQuestions, instinkExtra);
