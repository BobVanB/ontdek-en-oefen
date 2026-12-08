// Extra weetjes horen niet bij de leerbladen en zijn alleen na selectie onderdeel van een ronde.
const extraGrappig = [
  "Een dansende pizzadraak", "Een zingende sok op de maan",
  "Een pratende banaan op rolschaatsen", "Een vliegende pannenkoek met een hoed",
  "Een wolk die moppen vertelt", "Een taart met een zwemdiploma",
  "Een schaap dat sterren poetst", "Een appel met een duikbril",
  "Een konijn met een pannenkoekhoed", "Een kletsende aardbei"
];
const extraFantastisch = [
  "Een ruimtekoe in een vliegende koelkast", "Een robot op een pizzaplaneet",
  "Een trein van limonade op Mars", "Een ruimteschip van chocolade",
  "Een ijsjeswinkel op Saturnus", "Een vliegende fiets van kaas",
  "Een wolkenbus naar Jupiter", "Een ruimteraket van hagelslag",
  "Een dansende robot van stroopwafels", "Een treinstation op een ster"
];

// Per vraag: eerst de gewone afleiders en daarna de lastigere en bijna-goede afleiders.
const extraWeetjes = [
  {
    q: "Hoe konden jager-verzamelaars zonder aansteker vuur maken?",
    a: "Met vonken van geschikte stenen",
    why: "Met bepaalde stenen konden mensen vonken maken voor een vuur. Er bestaan ook andere manieren om vuur te maken.",
    wrong: [
      ["Met een elektrische aansteker", "Met een telefoon-app", "Met een moderne gaskachel", "Met een elektrische kookplaat"],
      ["Met een aansteker uit een winkel", "Met een lucifer uit een modern doosje", "Met een elektrisch fornuis", "Met een gasbrander uit een winkel"],
      ["Met stenen waar vanzelf een vlam uit blijft branden", "Met stenen die vuur maken zodra ze in water liggen", "Met stenen die zelf als brandhout verbranden", "Met stenen die vuur maken zonder vonken of warmte"]
    ]
  },
  {
    q: "Waarvoor konden jager-verzamelaars vuur gebruiken?",
    a: "Om warm te blijven en eten klaar te maken",
    why: "Een vuur kon warmte geven. Mensen konden er ook eten mee bereiden.",
    wrong: [
      ["Om een telefoon op te laden", "Om een trein te laten rijden", "Om een auto te starten", "Om televisie te kijken"],
      ["Om een koelkast aan te zetten", "Om een computer te laten werken", "Om een elektrisch licht aan te doen", "Om een lift te besturen"],
      ["Om eten te bevriezen en af te koelen", "Om het kamp kouder te maken en voedsel te bevriezen", "Om water in ijs te veranderen in plaats van het te verwarmen", "Om het eten koud te houden in plaats van het te bereiden"]
    ]
  },
  {
    q: "Wat maakten jager-verzamelaars bijvoorbeeld van vuursteen?",
    a: "Scherpe messen en pijlpunten",
    why: "Vuursteen was handig voor gereedschap zoals messen en pijlpunten. Met bepaalde stenen konden mensen ook vonken maken.",
    wrong: [
      ["Telefoons en computers", "Treinen en auto's", "Plastic flessen en schermen", "Vliegtuigen en liften"],
      ["Moderne fietsbellen en lampen", "Elektrische motoren en batterijen", "Glazen telefoonschermen en camera's", "Plastic knopen en ritsen"],
      ["Messen van zacht papier zonder scherpe kant", "Pijlpunten van ijs die meteen smelten", "Messen van wol zonder scherpe kant", "Pijlpunten van zachte bladeren"]
    ]
  },
  {
    q: "Wat konden jager-verzamelaars van bot maken?",
    a: "Naalden om mee te werken",
    why: "Bot en gewei konden worden gebruikt voor werktuigen, zoals naalden.",
    wrong: [
      ["Een elektrische trein", "Een moderne telefoon", "Een computer met scherm", "Een vliegtuig met motor"],
      ["Een telefoonoplader", "Een fietslamp met batterij", "Een afstandsbediening", "Een elektrische broodrooster"],
      ["Een levende boom met wortels", "Een levende vis met kieuwen", "Een levende vogel met vleugels", "Een levende koe met poten"]
    ]
  },
  {
    q: "Wat konden mensen van dierenhuiden maken?",
    a: "Kleding en tassen",
    why: "Jager-verzamelaars konden huiden en vachten gebruiken voor kleding en tassen.",
    wrong: [
      ["Computers en telefoons", "Auto's en treinen", "Vliegtuigen en helikopters", "Batterijen en schermen"],
      ["Elektrische kachels en lampen", "Moderne ritsen en motoren", "Glazen schermen en camera's", "Plastic wielen en batterijen"],
      ["Levende vissen en vogels", "Groeiende bomen en planten", "Nieuwe wolken en regen", "Levende koeien en schapen"]
    ]
  },
  {
    q: "Hoe konden sommige jager-verzamelaars over het water reizen?",
    a: "Met een kano van een uitgeholde boomstam",
    why: "Sommige kano's waren gemaakt van een uitgeholde boomstam. Mensen gebruikten ze om te reizen en te jagen.",
    wrong: [
      ["Met een modern cruiseschip", "Met een elektrische trein", "Met een vliegtuig", "Met een onderzeeër met motor"],
      ["Met een motorboot uit een fabriek", "Met een moderne veerboot", "Met een stoomschip", "Met een elektrisch jacht"],
      ["Met een kano zonder ruimte om iemand mee te nemen", "Met een kano van papier die meteen uit elkaar valt", "Met een kano van ijs die meteen smelt", "Met een kano van zand die in het water uit elkaar valt"]
    ]
  },
  {
    q: "Wat konden jager-verzamelaars gebruiken om vis te vangen?",
    a: "Een net of een fuik",
    why: "Een fuik is een soort val waar vissen in kunnen zwemmen. Mensen gebruikten ook netten om vis te vangen.",
    wrong: [
      ["Een telefoon of een tablet", "Een auto of een trein", "Een televisie of een computer", "Een vliegtuig of een lift"],
      ["Een elektrische stofzuiger", "Een moderne wasmachine", "Een telefoonoplader", "Een koelkast uit een winkel"],
      ["Een net met grote gaten waar alle vissen doorheen zwemmen", "Een fuik zonder opening waar geen vis in kan", "Een net dat helemaal niet in het water komt", "Een fuik die vissen niet kan tegenhouden"]
    ]
  },
  {
    q: "Wat zie je veel op de oude schilderingen in de grot van Lascaux?",
    a: "Dieren", why: "In de grot van Lascaux zijn veel dieren geschilderd.",
    wrong: [
      ["Moderne auto's", "Telefoons", "Computers", "Elektrische treinen"],
      ["Alleen moderne voertuigen", "Alleen telefoons", "Alleen foto's van winkels", "Alleen geschreven e-mails"],
      ["Alleen planten, geen dieren", "Alleen mensen, geen dieren", "Alleen gereedschap, geen dieren", "Alleen handafdrukken, geen dieren"]
    ]
  },
  {
    q: "In welk land ligt de grot van Lascaux?",
    a: "Frankrijk", why: "Lascaux is een grot in Frankrijk.",
    wrong: [
      ["Op de zon", "Op de bodem van de oceaan", "Op de Noordpool", "Op de Zuidpool"],
      ["Nederland", "Engeland", "Zweden", "Litouwen"],
      ["België", "Duitsland", "Spanje", "Italië"]
    ]
  },
  {
    q: "Bij de Alpen zijn resten van oude huizen gevonden. Waar stonden die huizen op?",
    a: "Op palen", why: "Het waren huizen op palen. Zulke huizen heten paalwoningen.",
    wrong: [
      ["Op autowielen", "Op vliegtuigen", "Op treinen", "Op fietsen"],
      ["Op moderne vrachtwagens", "Op vliegtuigwielen", "Op treinwielen", "Op moderne plastic wielen"],
      ["Op autowielen in plaats van palen", "Op treinwielen in plaats van palen", "Op vliegtuigwielen in plaats van palen", "Op vrachtwagens in plaats van palen"]
    ]
  },
  {
    q: "Waar zijn resten van oude huizen op palen gevonden?",
    a: "Bij meren en rivieren", why: "Bij de Alpen zijn resten van huizen op palen gevonden bij water, zoals meren en rivieren.",
    wrong: [
      ["Op moderne vliegvelden", "In winkelcentra", "In glazen wolkenkrabbers", "Op parkeerplaatsen"],
      ["Alleen op de bodem van de oceaan", "Alleen op snelwegen", "Alleen in treinstations", "Alleen op moderne bruggen"],
      ["Alleen midden op zee, niet bij meren", "Alleen op de Noordpool, niet bij rivieren", "Alleen in de woestijn, niet bij water", "Alleen diep onder de oceaan, niet bij meren"]
    ]
  },
  {
    q: "Wat is er bijzonder aan Stonehenge?",
    a: "Er staan grote stenen in een kring", why: "Stonehenge is een bijzondere plek in Engeland met grote stenen in een kring.",
    wrong: [
      ["Er staat een modern treinstation", "Er staat een winkel met auto's", "Er staat een flat van glas", "Er staat een vliegveld"],
      ["Er staat een kring van plastic speelgoed", "Er staat een stapel glazen flessen", "Er staat een rij lantaarnpalen", "Er staat een kring van kartonnen dozen"],
      ["Er staat een kring van houten palen, geen grote stenen", "Er staat een kring van plastic blokken, geen grote stenen", "Er staat een kring van glazen zuilen, geen grote stenen", "Er staat een kring van ijzeren hekken, geen grote stenen"]
    ]
  },
  {
    q: "Weten onderzoekers precies waarvoor Stonehenge werd gebruikt?",
    a: "Nee, ze proberen dat nog te begrijpen", why: "Onderzoekers proberen nog steeds meer te begrijpen over de betekenis van Stonehenge.",
    wrong: [
      ["Ja, het was een telefoonwinkel", "Ja, het was een vliegveld", "Ja, het was een treinstation", "Ja, het was een parkeergarage"],
      ["Ja, ze weten alles zeker en zoeken niets meer uit", "Ja, de bouwers hebben alles op een telefoon gezet", "Ja, er hing een moderne gebruiksaanwijzing bij", "Ja, een filmcamera heeft de bouw opgenomen"],
      ["Ja, ze weten precies waarvoor het diende", "Ja, ze kennen de hele betekenis zonder vragen", "Ja, ze hoeven niets meer te onderzoeken", "Ja, alle vragen over de betekenis zijn opgelost"]
    ]
  },
  {
    q: "Wat vonden onderzoekers op de oude plek Kernavė?",
    a: "Sporen van mensen uit verschillende tijden", why: "In Kernavė zijn sporen gevonden uit de prehistorie én uit latere tijden.",
    wrong: [
      ["Alleen nieuwe computers", "Alleen moderne auto's", "Alleen nieuwe telefoons", "Alleen spullen die morgen gemaakt worden"],
      ["Alleen spullen uit een supermarkt", "Geen enkel spoor van mensen", "Alleen verhalen uit de toekomst", "Alleen een modern vliegveld"],
      ["Alleen sporen uit de prehistorie, niets van later", "Alleen sporen uit de middeleeuwen, niets van eerder", "Alleen sporen uit één jaar", "Geen sporen van mensen uit verschillende tijden"]
    ]
  },
  {
    q: "Waarom noemen we een vrouw van heel lang geleden Trijntje?",
    a: "Haar botten zijn bij een spoorlijn gevonden", why: "Onderzoekers gaven haar de naam Trijntje omdat haar skelet bij een spoorlijn werd gevonden.",
    wrong: [
      ["Ze bestuurde een elektrische trein", "Ze werkte op een modern station", "Ze kocht een treinkaartje", "Ze bouwde een telefoon"],
      ["Haar naam stond op een treinkaartje", "Haar naam stond op een telefoon", "Ze werkte in een treinenfabriek", "Haar naam stond op een modern stationsbord"],
      ["Haar echte naam was zeker Trijntje", "Haar naam stond in een dagboek uit haar tijd", "Ze schreef haar naam zelf op een brief", "Ze kreeg die naam omdat ze een trein bouwde"]
    ]
  },
  {
    q: "Weten we hoe Trijntje echt heette?",
    a: "Nee, die naam kennen we niet", why: "Trijntje is een naam die mensen haar later gaven. Haar echte naam kennen we niet.",
    wrong: [
      ["Ja, ze vertelde het via een telefoon", "Ja, het stond op een treinkaartje", "Ja, het stond in een moderne app", "Ja, ze stuurde een e-mail"],
      ["Ja, het stond op een paspoort uit haar tijd", "Ja, het stond in een krant uit haar tijd", "Ja, het stond op een station uit haar tijd", "Ja, het stond op een telefoon uit haar tijd"],
      ["Ja, ze heette zeker Trijntje", "Ja, haar naam is in een dagboek gevonden", "Ja, haar naam is in een brief gevonden", "Ja, haar naam is op een geboorteakte gevonden"]
    ]
  },
  {
    q: "Hoe leefde Trijntje, heel lang geleden?",
    a: "Als jager-verzamelaar", why: "Trijntje leefde als jager-verzamelaar. Ze leefde dus van wat mensen in de natuur vonden en vingen.",
    wrong: [
      ["Als treinbestuurder", "Als vliegtuigpiloot", "Als automonteur", "Als computerbouwer"],
      ["Als bestuurder van een elektrische trein", "Als piloot van een modern vliegtuig", "Als verkoper van telefoons", "Als maker van computers"],
      ["Als treinbestuurder, niet als jager-verzamelaar", "Als vliegtuigpiloot, niet als jager-verzamelaar", "Als automonteur, niet als jager-verzamelaar", "Als computerbouwer, niet als jager-verzamelaar"]
    ]
  },
  {
    q: "Waarom heet een trechterbeker zo?",
    a: "De pot lijkt een beetje op een trechter", why: "Sommige potten van hunebedbouwers lijken een beetje op een trechter. Daarom heten ze trechterbekers.",
    wrong: [
      ["De pot heeft een telefoonscherm", "De pot heeft een elektrische motor", "De pot lijkt op een moderne auto", "De pot is gemaakt door een robot"],
      ["De pot werd gebruikt als treinwiel", "Er paste een levende koe in", "De pot lijkt op een televisie", "De pot kon een trein besturen"],
      ["De pot lijkt op een platte schaal in plaats van een trechter", "De pot lijkt op een rechte buis in plaats van een trechter", "De pot lijkt op een bol in plaats van een trechter", "De pot lijkt op een kubus in plaats van een trechter"]
    ]
  },
  {
    q: "Waarvoor konden hunebedbouwers hun potten gebruiken?",
    a: "Om eten in te bewaren", why: "Hunebedbouwers konden bijvoorbeeld eten in hun potten bewaren.",
    wrong: [
      ["Om telefoons op te laden", "Om treinen te besturen", "Om auto's te programmeren", "Om computers te bouwen"],
      ["Om een trein in te bewaren", "Om een kudde koeien in te bewaren", "Om een koelkast in te bewaren", "Om een auto in te bewaren"],
      ["Alleen om vee in te laten slapen", "Alleen om planten in te laten groeien", "Alleen om vuur mee te maken", "Alleen als versiering"]
    ]
  },
  {
    q: "Wie was Krijn?",
    a: "Een neanderthaler van wie resten zijn gevonden", why: "Krijn was een neanderthaler: een oude mensensoort. Van hem zijn resten gevonden in Nederland.",
    wrong: [
      ["Een moderne uitvinder", "Een computer uit een winkel", "Een vliegtuigpiloot", "Een automonteur"],
      ["Een Egyptisch beeld", "Een Vikingzwaard", "Een Romeinse munt", "Een middeleeuws schip"],
      ["Een mammoet van wie resten zijn gevonden", "Een dinosaurus van wie resten zijn gevonden", "Een holenbeer van wie resten zijn gevonden", "Een sabeltandtijger van wie resten zijn gevonden"]
    ]
  },
  {
    q: "Wat hebben mensen gevonden van een heel oud vuur?",
    a: "Een oude haard, een plek waar vuur brandde", why: "Een haard is een plek waar mensen vuur maakten. Er is een haard gevonden van heel lang geleden.",
    wrong: [
      ["Een moderne telefoon", "Een elektrische trein", "Een computer", "Een vliegtuig"],
      ["Een nieuwe gloeilamp", "Een moderne oven uit een winkel", "Een elektrische kachel", "Een nieuwe magnetron"],
      ["Een oude slaapplaats, geen plek voor vuur", "Een oude voorraadpot, geen plek voor vuur", "Een oude stenen bijl, geen plek voor vuur", "Een oude trechterbeker, geen plek voor vuur"]
    ]
  },
  {
    q: "Wat kun je in een museum over vroeger bekijken?",
    a: "Oude vondsten die iets over vroeger vertellen", why: "In een museum kun je vondsten bekijken en er meer over leren.",
    wrong: [
      ["Alleen auto's die nog gemaakt moeten worden", "Alleen telefoons uit de toekomst", "Alleen plannen voor nieuwe vliegvelden", "Alleen computers die nog niet bestaan"],
      ["Alleen eten uit een supermarkt", "Alleen levende koeien", "Alleen nieuwe auto's", "Alleen wolken"],
      ["Alleen nieuwe spullen, geen oude vondsten", "Alleen toekomstige spullen, geen oude vondsten", "Alleen nieuwe gebouwen, geen oude vondsten", "Alleen spullen van morgen, geen oude vondsten"]
    ]
  },
  {
    q: "Waarom bekijken onderzoekers oude spullen?",
    a: "Om meer te leren over vroeger", why: "Oude spullen zijn sporen die iets kunnen vertellen over hoe mensen vroeger leefden.",
    wrong: [
      ["Om een telefoon op te laden", "Om een vliegtuig te besturen", "Om een computer te programmeren", "Om een nieuwe auto te maken"],
      ["Om te weten wat er morgen op televisie komt", "Om het weer van volgende week te voorspellen", "Om een moderne trein te laten rijden", "Om een app te bouwen"],
      ["Om precies te weten wat morgen gebeurt", "Om alleen de toekomst te onderzoeken", "Om te zien welke spullen volgende week gemaakt worden", "Om alleen nieuwe apparaten te testen"]
    ]
  },
  {
    q: "Wat wordt er in een archief bewaard?",
    a: "Oude stukken die kunnen helpen bij onderzoek", why: "In een archief worden oude stukken bewaard. Daarmee kun je dingen over vroeger onderzoeken.",
    wrong: [
      ["Alle auto's van Nederland", "Alle levende dieren van Nederland", "Alle gebouwen van Nederland", "Alle wolken boven Nederland"],
      ["Alleen levende dieren, geen oude stukken", "Alleen nieuwe auto's, geen oude stukken", "Alleen eten, geen documenten", "Alleen speelgoed, geen oude stukken"],
      ["Alleen nieuwe stukken, nooit oude", "Alleen stukken over de toekomst", "Alleen spullen zonder informatie", "Geen stukken om iets over vroeger te onderzoeken"]
    ]
  },
  {
    q: "Zijn er geschreven stukken uit de prehistorie?",
    a: "Nee, mensen schreven toen nog niet", why: "De prehistorie is de tijd voordat mensen schreven. Andere vondsten, zoals potten, kunnen wel iets vertellen.",
    wrong: [
      ["Ja, mensen schreven e-mails", "Ja, mensen stuurden appjes", "Ja, mensen maakten moderne kranten", "Ja, mensen schreven op telefoons"],
      ["Ja, iedereen had een gedrukt boek", "Ja, iedereen schreef op een computer", "Ja, mensen schreven in moderne paspoorten", "Ja, mensen schreven treinkaartjes"],
      ["Ja, mensen schreven al brieven", "Ja, mensen hielden al geschreven dagboeken bij", "Ja, mensen schreven hun namen al op", "Ja, mensen schreven al verhalen op"]
    ]
  }
];

const ratedExtraQuestions = extraWeetjes.map(({ q, a, why, wrong }) => ({
  lesson: 6, q, a, why, wrong: [extraGrappig, extraFantastisch, ...wrong]
}));
const extraQuestions = ratedExtraQuestions.map((question, index) => ({
  ...question,
  wrong: [
    ...Array.from({ length: 4 }, (_, offset) => extraGrappig[(index + offset) % extraGrappig.length]),
    ...question.wrong.slice(2).flat()
  ]
}));
