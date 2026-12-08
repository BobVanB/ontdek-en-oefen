# Tijdreisclub

Een vrolijke oefenwebsite voor groep 5 bij Blink Wereld, thema 5.1: Jagers en boeren.

## Starten met Docker

```sh
docker build -t tijdreisclub .
docker run --rm -p 127.0.0.1:8000:8000 -v tijdreisclub-data:/data tijdreisclub
```

Open [localhost:8000](http://localhost:8000). Stop de container met Ctrl+C. Afgeronde toetsen worden in de SQLite-database in het Docker-volume `tijdreisclub-data` bewaard; ze blijven bestaan na het stoppen, opnieuw bouwen of vervangen van de container. Gebruik steeds hetzelfde volume. Oefenrondes en afgebroken toetsen worden niet opgeslagen. De app werkt zonder internet; alleen de externe bronlinks hebben internet nodig.

## Starten zonder Docker

De app heeft Python 3.9 of nieuwer nodig en geen extra Python-pakketten. Voer de commando's uit vanuit de projectmap (de map met `server.py`).

### Linux

1. Controleer of Python beschikbaar is:

   ```sh
   python3 --version
   ```

   Installeer zo nodig Python 3 via de pakketbeheerder van je Linux-distributie.
2. Start de app:

   ```sh
   python3 server.py
   ```

### Windows

1. Installeer zo nodig Python 3.9 of nieuwer via [python.org](https://www.python.org/downloads/). Selecteer tijdens de installatie **Add python.exe to PATH** als die optie wordt getoond.
2. Open PowerShell of Windows Terminal in de projectmap en controleer Python:

   ```powershell
   py --version
   ```

3. Start de app:

   ```powershell
   py server.py
   ```

   Als `py` niet beschikbaar is, gebruik dan `python server.py`.

Open daarna [http://localhost:8000](http://localhost:8000) in je browser. Laat het terminalvenster open zolang je de app gebruikt; stop de server met Ctrl+C. Afgeronde toetsen worden lokaal opgeslagen in `data/toetsen.sqlite3`. Kies eventueel een andere gegevensmap met `--data-dir`, bijvoorbeeld `python3 server.py --data-dir /pad/naar/data` op Linux of `py server.py --data-dir "$env:USERPROFILE\tijdreisclub-data"` in PowerShell. De app bindt standaard alleen aan dit apparaat. Gebruik niet `python -m http.server`: die server kan geen toetsen opslaan.

**Privacy:** namen en antwoorden worden lokaal opgeslagen. Het begeleidersoverzicht heeft geen wachtwoord en is bedoeld voor mensen die dit apparaat vertrouwen. De opgegeven Docker-poort is daarom alleen bereikbaar op het apparaat zelf; stel de app niet open voor internet of een gedeeld netwerk. Gebruik desgewenst een bijnaam. Verwijder toetsen via het begeleidersoverzicht en maak zelf een veilige back-up van het volume als de resultaten belangrijk zijn.

## Zo werkt het

- **Oefenen:** kies één of meer lessen en beantwoord eindeloos vragen, met meteen uitleg. Na alle vragen uit de gekozen lessen begint een nieuwe, geschudde ronde.
- **Toets:** vul een naam in of kies een eerder gebruikte naam en kies lessen, aantal vragen, antwoordniveau en beoordeling. Bekijk eerst de rustige starttips. Elke vraag komt maximaal eenmaal voor per toets. Na afloop worden score, antwoorden, getoonde opties en uitleg automatisch opgeslagen. Wacht tot de bevestiging verschijnt; bij een fout kun je opnieuw proberen.
- **Voor begeleiders:** open het overzicht vanaf de beginpagina, filter op naam en bekijk of verwijder een afgeronde toets. Een naam verdwijnt uit de keuzelijst als alle bijbehorende toetsen zijn verwijderd.
- **Ontdekken:** bekijk illustraties, leerstof en extra weetjes. De links naar Nederlandstalige pagina's zijn optioneel; de Engelstalige oorspronkelijke UNESCO-bronnen staan apart.

Wie tijdens een ronde naar het begin wil, krijgt op de pagina de keuze om verder te gaan of te stoppen. Bij stoppen worden de antwoorden van die ronde niet bewaard.

Extra weetjes horen niet bij de schoolstof. Ze worden standaard niet gevraagd; vink **Extra weetjes** aan om ze toe te voegen, of kies alleen de extra weetjes. De extra vragen zijn in de ronde en de terugblik herkenbaar als extra.
Via **Oefen de extra weetjes** onderaan Ontdekken staan juist alleen de extra weetjes alvast geselecteerd; daar kun je ook lessen toevoegen.

De schoolvragenbank bevat 93 vragen. Vragen worden iedere ronde geschud. Bij elke vraag worden drie foute antwoorden gekozen en samen met het juiste antwoord geschud; veel vragen hebben extra foute antwoorden om uit te kiezen. De foute opties verschillen van bijna goed tot lekker gek. Oefenrondes herhalen uiteindelijk de vragen; er worden geen nieuwe vragen via internet of AI opgehaald. De beoordeling verandert alleen de cijferberekening, niet de vragen of het aantal goed. Met `p = aantal goed / totaal` is het cijfer (afgerond op één decimaal):

Het **antwoordniveau** is een aparte keuze, zowel voor oefenen als voor toetsen. Gemengd gebruikt de gewone vragen; laag en midden gebruiken de volledige beoordeelde vragenbank. Per gewone vraag kiest de app willekeurig tussen twee formuleringen van de vraag en het goede antwoord. De varianten tellen samen als één vraag; in een ronde verschijnt dus maar één formulering van die vraag. Hoog gebruikt een kleinere, apart nagekeken selectie instinkvragen: deze vragen hebben elk minimaal vier verschillende bijna-goede foute antwoorden. Het instelscherm laat bij elke lesselectie zien hoeveel vragen beschikbaar zijn. Eén ster is heel ver gezocht, vijf sterren lijkt sterk op het juiste antwoord. De percentages hieronder zijn per getrokken fout antwoord; de drie gekozen antwoorden zijn verschillend. Midden heeft minder gekke antwoorden dan voorheen; op hoog worden alleen instinkers getrokken.

| Antwoordniveau | 1 ster | 2 sterren | 3 sterren | 4 sterren | 5 sterren |
| --- | ---: | ---: | ---: | ---: | ---: |
| Laag | 40% | 30% | 15% | 10% | 5% |
| Midden | 5% | 5% | 20% | 30% | 40% |
| Hoog | 0% | 0% | 0% | 0% | 100% |

Antwoordniveau en cijferbeoordeling staan los van elkaar.

| Beoordeling | Berekening |
| --- | --- |
| Laag (mild) | 1 + 9 × p^0,6 |
| Midden | 1 + 9 × p^0,8 |
| Hoog (streng) | 1 + 9 × p |

Dit zijn oefencijfers, geen officiële schoolnormen. Bij alle niveaus is 0 goed een 1 en alles goed een 10.

## Vragen uitbreiden

De vragen staan per les in `site/questions/les-1.js` tot en met `les-5.js`. Voeg een vraag toe aan het passende bestand met lesnummer (`lesson`), vraag (`q`), één juist antwoord (`a`), minimaal drie verschillende foute antwoorden (`wrong`) en uitleg (`why`). Controleer nieuwe vragen en alle antwoorden tegen het leerblad. Zet alleen antwoorden in `wrong` die bij die vraag echt onjuist zijn. Bij meer dan drie foute antwoorden kiest de website er per keer willekeurig drie. Houd `q` uniek, zodat een toets geen identieke vragen bevat.

De beoordeelde niveauvragen staan in `site/questions/niveauvragen.js`. Daar bevat `wrong` vijf lijsten, in volgorde van één tot vijf sterren, met minimaal vier unieke foute antwoorden per lijst. Sommige bestaande vragen gebruiken gedeelde fantasieantwoorden voor één en twee sterren en eigen groepen voor de overige sterren. Controleer ook hier alle antwoorden tegen het leerblad. De app kiest eerst een ster op basis van bovenstaande kansen en dan een willekeurig nog niet gekozen antwoord uit die groep.
Waar dezelfde foute antwoorden op een bestaande vraag passen, staat in dat bestand een expliciete koppeling. Controleer bij iedere koppeling dat alle antwoorden ook voor de bestaande vraag onjuist zijn. Behoud voor nieuwe schoolvragen ook een beoordeelde versie.

De selectie voor hoog staat in `site/questions/instinkvragen.js`. Voeg een vraag pas toe wanneer alle afleiders inhoudelijk fout zijn en dicht bij het juiste antwoord liggen. Deze lijst is bewust kleiner dan de volledige vragenbank.

De vragen over de extra weetjes staan apart in `site/questions/extra.js`. Ze toetsen begrijpelijke ideeën uit de ontdekkingen, geen exacte aantallen of kennis van een specifieke bron. De bronnen blijven optioneel bij de weetjes staan. Baseer nieuwe vragen op de ontdekkingen, controleer ze tegen hun bronnen en voeg vijf beoordeelde antwoordgroepen toe. De gemengde set wordt daaruit opgebouwd.

De niveautests zijn zonder extra pakketten uit te voeren: start vanuit de projectmap `python3 -m http.server 8000` en open [tests/niveau.html](http://localhost:8000/tests/niveau.html).
De opslagtests draaien met `python3 -m unittest discover -s tests -p test_server.py`.

## Bronnen en keuzes

De vragen zijn met de zes meegeleverde foto's van het leerblad en de woordenlijst vergeleken; de bestaande Markdown-scan was een hulpmiddel en niet de primaire bron. De vragen zijn in eigen woorden geschreven. De leerbladen noemen de laatste ijstijd als herkomst van de hunebedstenen. Omdat dit historisch omstreden is, vragen we niet naar welke ijstijd dat was. De overige genoemde tijdsaanduidingen volgen het leerblad.

De ontdekmodus bevat daarnaast extra informatie over onder meer [Lascaux](https://whc.unesco.org/en/list/85/), [prehistorische paalwoningen](https://whc.unesco.org/en/list/1363/), [Stonehenge](https://whc.unesco.org/en/list/373/) en [Kernavė](https://whc.unesco.org/en/list/1137/), gecontroleerd bij UNESCO en apart gemarkeerd van de schoolstof. Bij de weetjes staan ook Nederlandstalige links naar verwante onderwerpen, onder meer bij [WikiKids](https://wikikids.nl/Stonehenge) en de [Canon van Nederland](https://www.canonvannederland.nl/nl/hunebedden). Niet elke Nederlandstalige link gaat over precies dezelfde vindplaats. De website gebruikt een eigen tekening en emoji, geen afbeeldingen uit het lesmateriaal.

De extra weetjes over het dagelijks leven van jager-verzamelaars, waaronder vuur, gereedschap, kleding en kano's, zijn gebaseerd op [Trijntje](https://www.canonvannederland.nl/nl/trijntje) van de Canon van Nederland. De weetjes over vondsten en slaapplaatsen zijn gebaseerd op de tentoonstelling [Archeologie van Nederland](https://www.rmo.nl/tentoonstellingen/vaste-tentoonstellingen/archeologie-van-nederland/) van het Rijksmuseum van Oudheden. Het weetje over archieven komt van het [Nationaal Archief](https://www.nationaalarchief.nl/onderzoeken/hoe-doe-ik-onderzoek-in-archieven); geschreven archiefstukken zijn geen bronnen uit de prehistorie. De bronnen zijn Nederlandstalig, maar sommige zijn vooral voor volwassenen geschreven.
