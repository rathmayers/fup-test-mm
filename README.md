# F&P-Website 2027

Neuumsetzung des Entwurfs „fup2“ mit Astro, Tailwind und React. Grundlage sind zwei Audits der bisherigen Website und eine Bewertung des Entwurfs; sie liegen außerhalb dieses Repositorys.

## Starten

Voraussetzung: Node.js ab 22.23.4. Mit nvm: `nvm install` in diesem Ordner, die Version steht in `.nvmrc`.

```bash
npm install
npm run dev        # Entwicklung, http://localhost:4321
npm run build      # Typprüfung und fertige Seiten in dist/
npm run preview    # fertige Seiten lokal ansehen
```

Automatische Prüfung (Barrierefreiheit, Tastatur, Breiten, Links):

```bash
npx playwright install chromium   # einmalig
npm run build && npm run test:a11y
```

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| `src/pages` | Eine Datei je Seite |
| `src/components` | Kopf, Fuß, Seitenkopf; `Reinhold.tsx` und `Expertensuche.tsx` sind die einzigen React-Teile |
| `src/data` | Alle Inhalte: Partner, Mandate, Situationen, Branchen, Firmendaten (`site.ts`) |
| `src/lib/suche.ts` | Suchlogik und Kompetenzfilter |
| `src/styles/global.css` | Design-Tokens und Fokus-Stil |
| `tests/a11y.mjs` | Prüfung des fertigen Builds |

## Was sich gegenüber dem Entwurf geändert hat

- Mobiles Menü, Sprunglink, sichtbarer Fokus, Beschriftungen, Dialog mit Escape.
- Kontaktseite mit Formular; Telefon und E-Mail sind Links; Seiten für Impressum und Datenschutz.
- Reinhold ist als Stichwortsuche gekennzeichnet. Erfundene Verfügbarkeiten und die vorgetäuschte Übergabe sind entfernt.
- Der schwebende Reinhold-Knopf ist entfallen, weil er Inhalte verdeckte. Hauptaktion ist „Experten anfragen“.
- Partnerbereich und Vermittler-Login sind nicht enthalten. Sie brauchen Anmeldung und Datenbank.
- Abgeschnittene Texte: Vier Branchentexte wurden neu formuliert (Papier, Private Equity, Energie, Handel), weitere auf den letzten vollständigen Satz gekürzt. Drei Mandate mit klarem Ergebnis stehen auf der Startseite. **Bitte fachlich gegenlesen.**

## Drei Gestaltungen

| Name | Grundlage |
| --- | --- |
| `kupfer` | Entwurf fup2: Dunkelblau, Kupfer, Noto Serif Display |
| `klassisch` | Bisheriges Erscheinungsbild von fup-ag.com: Schwarz, Weiß, Blau `#004F9F`, Kanit und Roboto, Logo-Bögen |
| `modern` | Weiterentwicklung von `klassisch`: dieselben Schriften und dasselbe Blau, dazu Gelb als Signalfarbe, Farbflächen, runde Formen und Bewegung |

Bei `modern` schließt der rechte Bogen des Logos die Öffnung im „C“ (`Ring.astro`), passend zur Frage „Wo ist Ihre Lücke?“. Die Pfade stammen unverändert aus dem Logo, nur ihr Abstand ändert sich. **Diese Verwendung des Logos sollte F&P freigeben.** Alle Bewegungen entfallen, wenn im Betriebssystem „Bewegung reduzieren“ eingestellt ist.

Inhalt und Funktionen sind in allen drei Fassungen identisch. Im Entwurf schaltet die Leiste ganz oben um; `?ci=kupfer`, `?ci=klassisch` oder `?ci=modern` in der Adresse öffnet eine Fassung direkt.

**Endgültig festlegen:** `ci` in `src/data/site.ts` auf den gewünschten Namen setzen. Mit `entwurf: false` verschwindet die Umschaltleiste. Die Werte aller Fassungen stehen in `src/styles/global.css`.

## Farben

Die Farben heißen nach ihrer Rolle, nicht nach dem Farbton.

| Verwendung | Rolle | `kupfer` | `klassisch` | `modern` |
| --- | --- | --- | --- | --- |
| Links auf hellem Grund | `accent` auf `paper` / `tint` | 5,1:1 / 4,6:1 | 8,0:1 / 7,2:1 | 8,0:1 / 7,0:1 |
| Grauer Text auf hellem Grund | `muted` auf `paper` / `tint` | 6,2:1 / 5,6:1 | 7,5:1 / 6,7:1 | 7,7:1 / 6,7:1 |
| Text auf dunklem Grund | `soft` auf `dark` | 9,9:1 | 13,1:1 | 6,3:1 |
| Akzent auf dunklem Grund | `accent-light` auf `dark` | 7,9:1 | 21:1 | 4,9:1 |
| Rahmen von Feldern | `control` auf Weiß | 4,1:1 | 4,5:1 | 4,6:1 |

`accent` nicht auf dunklem Grund verwenden, `accent-light` nicht auf hellem.

## Offen vor der Veröffentlichung

- [ ] Impressum und Datenschutz: geprüfte Texte einsetzen (derzeit Platzhalter)
- [ ] Formular anschließen: `.env.example` nach `.env` kopieren und `PUBLIC_FORM_ENDPOINT` setzen. Bis dahin sendet das Formular nichts und sagt das auch. Der Empfänger muss Eingaben prüfen und Spam abwehren; das versteckte Feld `website` muss leer sein.
- [ ] Angaben klären: Rolle von Dr. Marek Jenöffy(-Lochau), Rolle von Götz Stapelfeldt (auf fup-ag.com zweimal geführt: „Board of directors“ und „Senior Partner“), 40 fehlende Orte, teils englische Profile
- [ ] Porträts, Kundenstimmen und Logos ergänzen
- [ ] Englische Fassung
- [ ] Inhaltspflege: Redaktionssystem auswählen
- [ ] Weiterleitungen von den alten Adressen (`/solutions/`, `/team/`, Standorte usw.)
- [ ] Prüfung mit Screenreader, echten Mobilgeräten und WAVE
- [ ] `entwurf: false` in `src/data/site.ts`: entfernt `noindex` und den Hinweis „Entwurf“

`npm audit` meldet Hinweise zu `domutils`/`css-select`. Sie stecken in einem Bauwerkzeug von Astro (`svgo`), landen nicht auf der Website und lassen sich mit einem späteren Astro-Update beheben. `npm audit fix --force` nicht ausführen, es würde Astro um zwei Hauptversionen zurücksetzen.
