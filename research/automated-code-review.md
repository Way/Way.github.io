# Aufbereitung: Automated Code Review und Verification

Stand 16. Dezember 2026. Arbeitsmaterial für einen Artikel, kein Entwurf.
Kennzeichnung: **[P]** auf der Primärseite gelesen, **[2H]** zweite Hand, **[SR]** Zahl stammt von der Firma selbst.
Gelesen haben die Seiten drei Recherche-Agenten. Selbst gegengelesen habe ich nur den Verification-Post von Anthropic. Jedes Zitat vor dem Druck an der Quelle prüfen.

Reddit und TikTok stehen in Abschnitt 11 (über Monid, rollierende 30 Tage bis 16. Dezember).

---

## 1. Worum es geht

**Gewählter Winkel (Stand 16. Dezember):** Stand der Technik und Lösungshorizont. Wie Teams der Flut an PRs gerecht werden, wie automatisches Review und Work Verification aussehen, wenn sie funktionieren, und was sie möglich macht. Die Kritik an Vendor-Benchmarks ist Nebenstrang und schrumpft auf einen Absatz.

**Kernaussage in einem Satz:** Der Flut wird niemand durch schnelleres Lesen gerecht. Die Teams an der Spitze ersetzen das Lesen: Der Agent liefert Belege mit, ein gemessener Reviewer prüft, und eine Policy entscheidet, wo noch ein Mensch nötig ist.

### 1.1 Die Flut in Zahlen

- Anthropic: 3.099 gemergte Änderungen pro Woche am 1. Juni, 38.876 am 9. November [SR].
- Spotify: „we now have 76% more PRs to review“ [SR, 2H].
- LeadDev-Umfrage (377 Befragte, gesponsert von CodeRabbit): 45 % nennen Review-Kapazität als größten Engpass.
- LinearB: Agent-PRs warten 5,25x länger auf einen Reviewer [SR, 2H].
- Faros: mediane Review-Zeit rund 5x bei hoher AI-Adoption [SR, 2H].
- Anthropic über sich selbst: „adding an AI reviewer alone is not enough. If a person still has to approve every change, people are still the limit.“

### 1.2 Stand der Technik: die Pipeline in vier Stationen

Was Anthropic, Reddit, Runway, Meta, das Grok-Bot-Team und andere unabhängig voneinander gebaut haben, hat dieselbe Form. Details in den Abschnitten 2, 5, 6 und 11.

| Station | Was passiert | Wer es so macht | Beleg |
|---|---|---|---|
| **Vor dem PR** | Der Agent prüft sich selbst: Tests, Build, Linter, App wirklich starten und bedienen. Ein zweiter Agent mit frischem Kontext liest den Diff. Korrekturen werden zu Lint-Regeln | Anthropic (`verify`-Skill), Tan (7 auf 167 Lint-Regeln), OpenAI (Lint-Meldung enthält die Reparaturanleitung), Stripe (höchstens zwei CI-Runden) | „On our team, Claude runs the tests, build, and linter before opening a pull request.“ |
| **Im PR** | Ein automatischer Reviewer sucht Bugs, Verifier bestätigen Funde, bevor sie gepostet werden. Dazu Belege statt Diff: Video, Screenshot, Statechart | Anthropic (Abstimmung der Verifier), Reddit (Personas, höchstes Risiko zählt), Cursor und Cognition (Aufnahmen), Tan | „our code review process has now really shrunk into looking at verification artifacts“ |
| **Freigabe** | Das Modell liefert Risiko und Funde, deterministischer Code entscheidet. Null, ein oder zwei Menschen je nach Stufe. Feste Pfade bleiben immer beim Menschen | Anthropic (Claude Approvals), Reddit (Code Lifecycle), Runway, Meta RADAR, Linear | „The model supplies evidence, but the policy decides whether that evidence qualifies for approval.“ |
| **Nach dem Merge** | Reverts und Incidents werden gezählt, jeder Incident wird ein Eval-Fall, Classifier werden nachgestellt. Rollback ist billig: Merge Queue, Flags, gestufter Rollout | Anthropic (täglicher Outer Loop), Runway, Rootly (Vorschlag) | „Any incidents are now an eval.“ |

Wie weit das trägt [alle SR]:

- Anthropic: 96 % der Änderungen mit höchstens einem Menschen, rund ein Drittel ohne.
- Reddit: 30,4 % der gemergten PRs nur mit AI-Approval.
- Runway: rund 70 % der reviewten Merges im Kern-API-Repo auf AI-Approval allein.
- Linear: 53 % der PRs nur mit Autor-Review (Oktober), im Januar 1 %.
- Meta RADAR: 331.000 Diffs automatisch gelandet.

### 1.3 Was es möglich macht

Die Voraussetzungen tauchen in fast jeder Quelle auf, meist in einem Nebensatz:

- **Eine saubere Codebasis.** Der Agent kopiert, was er vorfindet. Tan: Workarounds und Altlasten sehen für ihn wie das etablierte Muster aus.
- **Schnelle, stabile Tests.** Flaky Tests bringen dem Agenten bei, sie zu wiederholen statt den Code zu reparieren (Anthropic).
- **Eine Feature Map.** Liste aller Features aus Nutzersicht, als Vokabular und Prüfraster.
- **Billiges Zurückdrehen.** Anthropic: „invested heavily in making it fast and easy to undo mistakes“. Ohne das ist jede Stufe weniger Review ein größeres Risiko.
- **Ownership-Dateien.** Reddit und Anthropic hängen die Freigaberegel an Pfade und Teams.
- **Prüfregeln außer Reichweite der Änderung.** REVIEW.md vom Default-Branch, Szenarien als Holdout, signierte Ergebnisse vom Harness.
- **Eine eigene Messung.** Ohne Eval aus den eigenen Incidents ist jede Stufe Bauchgefühl (Abschnitt 4).
- **Eine Risikobeschreibung pro Produkt.** Anthropic: quer über Produkte „does not work“. Besser dem Modell beschreiben, wo es bei diesem System wehtut.

---

## 2. Die vier Ausgangsquellen, geprüft

### 2.1 Anthropic, drei Posts auf claude.dev

Alle drei [P], alle Zahlen [SR].

**„Our PRs doubled every 45 days. Here's how code review kept up."** Mohamed Hegazy, 8. Dezember 2026. <https://claude.dev/blog/our-prs-doubled-every-45-days/>

- Gemergte Änderungen pro Woche: 3.099 (1. Juni) auf 38.876 (9. November), mehr als 12x in 23 Wochen.
- Reverts pro 1.000 gemergte Änderungen: Juni 4,9, Juli 3,6, August 2,5, September 1,6, Oktober 1,6. Im Oktober 100.788 Änderungen. Fix-Forwards zählen nicht als Revert.
- Anfang November gingen 96 % der Änderungen mit höchstens einem Menschen durch, rund ein Drittel ganz ohne menschliches Review, „where policy allows“.
- Code Review fing Ende September „close to 80%“ der echten Incidents aus der Eval.
- Median Wartezeit auf Approval bei Claude.ai Web: 5 h auf 2 h. Erster Push bis Produktion: 21 h auf 8 h.
- Bausteine: Claude Approvals (deterministische Policy-Schicht, Beta), Risk-Classifier, PR Steward (bringt freigegebene PRs durch, „designed not to approve or merge anything itself“), täglicher Outer Loop, der Outcomes prüft und Classifier nachstellt.
- Immer mit Mensch: Billing, Nutzerdaten, Security, Login, Credentials, Compliance-Pfade.
- Was nicht funktioniert hat: ein Entscheidungsbaum über mehrere Vektoren (zu streng). Besser war, dem Modell das System zu beschreiben und es fragen zu lassen, ob diese Änderung zusätzliches menschliches Urteil braucht.
- Zur Eval: „We originally looked at code review comments. That did not turn out to be useful because code review comments can be subjective.“ Stattdessen zwölf Monate Incidents, Reverts, Fix-Forwards, öffentliche Issues, geblockte Canaries.
- Ehrliche Stellen: Vertrauen brauchte Zeit, Leute forderten weiter Reviews an, obwohl null Menschen erlaubt waren. Risiko-Klassifikation quer über verschiedene Produkte „does not work“.
- Der Post zitiert eine Harvard-Studie mit 655 Firmen: mehr PRs, längere Zeit bis zum Approval, 79 % hatten schon AI Code Review. Die Studie selbst ist ungelesen, Zusammenfassungen widersprechen sich in den Zahlen.

**„How the Claude Code team does code review."** Addy Osmani, Morgan Westlee Lunt, Qing Wang, 15. Oktober 2026. <https://claude.dev/blog/solving-code-review-at-anthropic/>

- Aufbau pro PR: parallele Agenten suchen Bugs, eine getrennte Gruppe Verifier stimmt über jeden Fund ab, gepostet wird nur, was genug Stimmen bekommt. Funde tragen Important, Nit oder Pre-existing.
- Menschen nach Risiko: niedrig keiner, mittel einer, hoch zwei. „An agent's approval never counts as a person's, either.“
- Noise: „We measure noise by watching what people do with the comments.“ Sortiert nach behoben, falsch, Absicht, egal. Dazu Läufe auf bekannt sauberen PRs.
- Konvergenz nach Umbau (max. 3 Runden, Re-Review nur auf dem Diff, Fehlerklassen statt Einzelfunde): bestanden nach einer Runde 65 % auf 78 %, fünf oder mehr Runden 8,9 % auf 1,5 %.
- Ein CLI-PR lief über Nacht durch mehr als fünfzig Review-Runden. Rund 59 % der wiederholten Funde betrafen alten Code.
- Substanzielle Kommentare auf internen PRs: 16 % auf 54 %.
- Offene Flanke, von ihnen selbst benannt: „We don't yet have circuit breakers that tighten approval when those numbers move; engineers here want them before more code moves to zero-human merges.“
- „Revert and incident rates are the guardrail: if they rise, we haven't saved human time, we've only moved it.“

**„How the Claude Code team thinks about verification."** Addy Osmani, 16. November 2026. <https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/>

- Drei Testarten, in die sich Investition lohnt: End-to-End (schwer zu täuschen), Property Tests, Differential Tests (das alte System ist das Orakel).
- „Running the app end to end matters more than tests.“ Ein `verify`-Skill pro Repo.
- Reliability-Checkliste mit 39 Punkten, jeder mit einem Trigger, der sich aus dem Diff lesen lässt. Pro Änderung greifen meist 3 bis 10.
- „If a change can modify the check that judges it, the check is broken.“ REVIEW.md wird vom Default-Branch gelesen, nie aus dem PR.
- Neue Gates starten im Observe-Modus. Jeder Commit trägt einen Stempel, wie er verifiziert wurde, auch „none“.
- Eval-Details: Repo wird auf den Stand zum Review-Zeitpunkt zurückgesetzt, ein Satz als Antwortschlüssel, nur Funde, die den Bug treffen, zählen. Gemergte, stabil gebliebene Änderungen sind die Kontrolle gegen Überflaggen. Tuning-Set und Test-Set getrennt. Recall wird für Rohfunde, nach Verifikation und im finalen Review einzeln gemessen.
- Aus Fehlern werden Regeln: Muster muss in mindestens zwei PRs auftreten und aus dem Diff erkennbar sein, drei Agenten versuchen es zu widerlegen, ein Mensch gibt die Regel frei.
- „Adding a second, more expensive, reviewer on top of the primary one is often a worse approach than tuning the primary.“

Kosten stehen in keinem der drei Posts. Die Produktseite nennt 15 bis 25 US-Dollar pro Review [SR].

### 2.2 Devin Stein auf X

<https://x.com/devstein64/status/2132646282292559940>, 15. Dezember 2026. Gelesen über einen X-Datenspiegel, x.com selbst blockt. Volltext:

> I strongly encourage all companies to build their own code review evals.
>
> We found out that an internal code review agent outperformed all vendors for a fraction of the cost.
>
> This is possible because
>
> (1) Models are really good at code review out of the box today
> (2) It's much easier to make an amazing code review bot for your organization than it is to make an amazing code review bot for every organization

- Stein ist Gründer und CEO von Dosu.
- Der Post zitiert den Launch von `/eval-builder` durch ClaudeDevs vom selben Tag: „/eval-builder in Claude Code turns your past pull requests into an eval. It runs /code-review on PRs with known bugs and shows you which bugs it caught and which it missed.“
- **Er nennt keine Zahl, keinen Vendor, keine Methode.** Ob „we“ Dosu ist, steht nicht da. Die Antworten unter dem Post waren nicht lesbar.
- Für den Artikel: als Behauptung zitierbar, als Beleg nicht. Die Belege liefern DoorDash und LinkedIn (Abschnitt 4).

### 2.3 Der Auto-Merge-Post

**Original nicht gefunden.** Autor, URL und Datum sind offen.

- Die fünf Kriterien (impact, verification, alignment, error detection, rollback cost) stammen aus Warps Open-Source-Skill `/merge-risk` von Ben Holmes. <https://x.com/BHolmesDev/status/2112653011369807971>, 20. Oktober 2026 [P].
- Wortwahl („software factory“, „separate agent + context window“) passt zu Holmes oder Warp. Das ist ein Indiz, kein Beleg.
- Warps Blogpost vom 29. November sagt noch: „we still own the final merge on every agent PR.“ <https://www.warp.dev/blog/agent-risk-assessment-code-review>
- Ein Dritter merkt an, dass Warp keine Outcome-Zahlen zu merge-risk veröffentlicht (dev.to, „Software Factories Need Receipts“, 29. November).

Im Artikel nur mit Link verwenden. Bis dahin tragen Runway, Meta und Anthropic das Thema besser, weil sie Zahlen liefern.

### 2.4 Lauren Tan, „All Code Is Slop (Except Mine)“

AI Engineer Code Summit 2026. Video hochgeladen 14. November 2026: <https://www.youtube.com/watch?v=O_zcc6Xl12g>. Offizielle Mitschrift mit Folien: <https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine>. Alles [P], alles [SR].

Was in deiner Zusammenfassung stimmt:

- 11.000 PRs in einem Monat: Folie zeigt 10.926 im Oktober, 809 im Juni.
- Revert-Rate „steady at about half a percent“. Definition und Zeitfenster nennt sie nicht.
- Ihre eigenen PRs: 68 im März, 3.127 im Oktober.
- 227 Contributors im Oktober, 15 im Juni.
- useEffect in Produktcode gebannt, 99 % der Kommentare gebannt (65.824 auf 1.227), Import-Sperre zwischen `electron-renderer` und `electron-main`, Bombadil, TLA+, Lean, Feature Map, `/statechart` in pstack.
- Lint-Regeln, die aus Korrekturen entstanden: 7 im Juli, 167 am 1. November.

Was korrigiert werden muss:

- **Die 70 % Tokens für Verification sind nicht die Zahl des Teams.** Sie stammen von Cindy Sridharan: „70% of my daily token spend goes into verifying patches“ (<https://x.com/copyconstruct/status/2118529738532925725>, 6. November). Tan sagt nur, bei ihr sei es ähnlich.
- Sie nennt es „inverse pyramid“, die Folie heißt „The Poteto pyramid“. „Trust pyramid“ steht nur in der Videobeschreibung.
- „Cursor agents“ meint Cursor Cloud Agents als Outer Loop, nicht den Editor.
- Firmenname laut offizieller Seite „SpaceXSI“, andere schreiben „SpaceXAI“. Nicht gegen eine offizielle Quelle geprüft.
- Performance hat auch Kosten: Cold Launch 39 % schneller, aber Idle Memory 488 auf 545 MiB.

Zitate, die tragen:

- „whenever you're correcting your agent, think about how you can make that a deterministic check instead of adding another line to your rules“
- „our code review process has now really shrunk into looking at verification artifacts instead. So things like videos, screenshots, diagrams, formal verification.“
- „if your inner coding loop produces slop, then automating that loop just produces more slop“
- Zu Formal Verification: „certainly not a silver bullet“

pstack: <https://github.com/cursor/plugins/tree/main/pstack>.

Die Kritik aus den YouTube-Kommentaren [P]:

- „PR count is now as useless as LOC“
- „Less than 0.5% reverted but how many fix prs to rework…?“
- „we get PR rate, but what's the bug rate?“
- Zum Outer Loop: „if you ask an agent for a review, it will ALWAYS find some things to improve.“ Das deckt sich mit Anthropics eigenem Befund (59 % der Wiederholungsfunde alter Code, ein PR mit fünfzig Runden).
- „We moved from slop to verified slop.“

---

## 3. Vendor-Vergleich

Nebenstrang. Im Artikel höchstens ein Absatz, hier als Hintergrund.

### 3.1 Der Befund

Jeder vom Anbieter gefahrene Benchmark setzt den Anbieter auf Platz 1: Greptile, Augment, Entelligence, Qodo, Kodus, Cursor, Macroscope. Der von CodeRabbit beauftragte Signal65-Report auch.

Dasselbe Produkt, vier Messungen:

| Greptile in … | Metrik | Wert |
|---|---|---|
| eigenem Test (Juli 2025) | Catch Rate | 82 % |
| Augments Test | F-Score | 45 % |
| Entelligence' Test | F1 | 36,9 % |
| GitHub ReviewBench | F1 | rund 33 % |

Fünf Metrik-Familien, fünf Sieger: Catch Rate, F1 gegen Golden Set, Resolution Rate, Grounded Recall, LLM-Judge-Ranking.

Schwächen, die sich durch fast alle Benchmarks ziehen: 30 bis 60 PRs, injizierte Bugs, Recall ohne Strafe für False Positives, LLM als Richter, nur öffentliche Open-Source-Repos, Tool-Versionen nicht festgehalten.

### 3.2 Der eine halbwegs unabhängige Benchmark

Martian CodeReviewBench, arXiv 2611.26942, 20. November 2026 [P]. <https://github.com/withmartian/code-review-benchmark>

- Online-Track aus dem öffentlichen GitHub-Event-Stream: ein Kommentar zählt als nützlich, wenn der Entwickler danach Code ändert. Rund 500.000 bewertete PRs.
- Median über 15 Tools: Precision 63,4 %, Recall 35,5 %.
- CodeRabbit Platz 1 bei Recall (48,9 %), Platz 14 bei Precision (51,2 %). Graphite umgekehrt.
- PR-Größe ist der stärkste Prädiktor. F1 fällt um rund 28 Punkte von kleinen zu sehr großen PRs.
- Einschränkung: Autoren teils von Greptile und Augment. Drei Vendor zitieren drei verschiedene Momentaufnahmen desselben Leaderboards, jeweils die günstige.

Akademisch dazu: c-CRAB (arXiv 2603.23448) misst, wie viel von dem, was menschliche Reviewer fanden, die Tools auch finden. Claude Code 32,1 %, Devin 24,8 %, Codex 20,1 %, alle Tools zusammen 41,5 %.

Ein Praxistest (dev.to, Mai 2026, Autor arbeitet bei Sentry [2H]): vier Reviewer auf 146 PRs eines Teams. 93,4 % der 617 Funde kamen von genau einem Reviewer. Die Tools finden also verschiedene Dinge.

### 3.3 Preise und Architektur

Preise sind 2026 von Seats auf Verbrauch gewandert. Alle Angaben datiert und beweglich.

| Produkt | Preis pro Review | Eigenheit |
|---|---|---|
| Claude Code Review | 15 bis 25 $ [SR] | Parallele Agenten plus Verifier, führt Code nicht aus |
| Cursor Bugbot | 1,00 bis 1,50 $ (seit Mai 2026) | Resolution Rate 78 % über 50.310 PRs [SR], selbst gewählte Metrik |
| CodeRabbit | 1 bis 3 $ („Carrots“) | 100 Mio. $ ARR, 3 Mio. PRs pro Woche [SR] |
| Greptile | 1 bis 10 Credits à 1 $ | Reviewer aus anderer Modellfamilie als der Autor |
| GitHub Copilot | 0,25 bis 10 $ je Stufe | Mehr als jedes fünfte Review auf GitHub [SR] |
| GitLab Duo | 0,25 $ pauschal | wirbt offen gegen „$15 to $25“ |
| Qodo | rund 1,55 $ | Judge-Agent filtert |
| Macroscope | rund 0,76 $ | Preis nach Diff-Größe |
| Cloudflare (Eigenbau) | Median 0,98 $ [SR] | 131.246 Läufe in 30 Tagen |
| DoorDash (Eigenbau) | rund 3 $ [2H] | ersetzt einen Vendor |

Zwischen Anthropic und Cloudflare liegt Faktor 15 bis 25. Was man dafür mehr bekommt, misst kein öffentlicher Benchmark.

Vor Veröffentlichung prüfen: Cursor-Seiten tragen laut Recherche das Banner „Cursor is now Grok Build“, eine Übernahme durch SpaceX ist nur aus zweiter Hand belegt. Sentrys Reviewer soll am 8. Dezember eingestellt worden sein, unbestätigt.

---

## 4. Die eigene Eval

### 4.1 Wer es gemacht hat

| Firma | Was | Zahl | Quelle |
|---|---|---|---|
| DoorDash | Eigenbau ersetzt Vendor, Benchmark „DashBench“ mit 105 Fällen (später revertete oder gehotfixte PRs plus harmlose) | 60,2 % der High/Critical-Funde führten zu Codeänderung, vorher 46 % mit dem Vendor. Recall 53,6 %, Precision 87,0 % | Mai 2026 [2H, Primärseite 403] |
| LinkedIn | Multi-Agent-Eigenbau, erklärt Build statt Buy | Acceptance 63,9 % über 5.230 Kommentare | 13. August 2026 [2H] |
| Datadog | Incident-Replay um Codex herum | In rund 22 % der untersuchten Incidents hätte das Feedback geholfen | OpenAI-Kundenstory, 9. Januar 2026 [2H] |
| Uber uReview | Eigenbau | 75 % der Kommentare nützlich, über 65 % adressiert | 12. August 2025 [2H] |
| Atlassian | Eigenbau RovoDev | 38,7 % der Kommentare führten zu Codeänderung, bei Menschen 44,45 % | arXiv 2601.01129 [2H] |
| Cloudflare | Eigenbau, weil Fertigtools „didn't offer enough flexibility“ | 288 Break-Glass-Overrides, rund 0,6 % | 20. April 2026 [2H] |
| Google Sashiko | Linux-Kernel-Reviewer | fängt 75,8 % bekannter Bugs, die Menschen übersehen hatten | 19. November 2026 [2H] |

DoorDash ist der sauberste Beleg für Steins These: gleicher Maßstab, Vendor gegen Eigenbau, Zahl davor und danach.

### 4.2 Das Rezept, auf das alle hinauslaufen

1. Vergangene PRs sammeln, die nachweislich etwas kaputt gemacht haben: Incidents, Reverts, Hotfixes.
2. Mindestens ebenso viele PRs dazu, die sauber geblieben sind. Ohne Kontrolle belohnt die Eval das Überflaggen.
3. Pro Bug-PR ein Satz Antwortschlüssel. Repo auf den Stand zum Review-Zeitpunkt zurücksetzen.
4. Zwei Zahlen messen: Recall auf bekannten Bugs, Noise auf sauberen PRs.
5. Ein Drittel zurückhalten. Zweimal laufen lassen, um die Streuung zu sehen.
6. Erst dann Vendor, Eigenbau und Konfigurationen gegeneinander stellen.

Anthropics `/eval-builder` empfiehlt mindestens 20 Bug-PRs und ebenso viele gesunde [P, Docs]. Das ist klein genug für einen Nachmittag.

Warum Review-Kommentare als Datenbasis ausfallen: subjektiv, lückenhaft, nicht konsistent (Anthropic). Warum Resolution Rate eine schwache Metrik ist: ein richtiger Hinweis, den der Autor ignoriert, zählt als Noise, ein behobener Nit als Signal. Inline-Suggestion-Buttons treiben die Rate unabhängig von der Richtigkeit (arXiv 2607.21997 [2H]).

Anknüpfung: Das ist „Woher weißt du, dass es funktioniert?“ angewendet auf Review. Error Analysis heißt hier Incident-Replay. Und es ist „Der Score und das Können“ mit Vendor-Leaderboards statt Modell-Leaderboards.

---

## 5. Von Review zu Verification

Die Verschiebung in einem Satz: Der Mensch liest nicht mehr den Diff, er liest den Beleg.

**Korrekturen werden zu deterministischen Checks.** Tan: 7 auf 167 Lint-Regeln in vier Monaten. OpenAI schreibt Remediation-Hinweise in die Lint-Fehlermeldung, damit der Agent sie genau dann liest, wenn er die Regel bricht (<https://openai.com/index/harness-engineering/>). Grenze: Architekturtests können „Paket A darf B nicht importieren“, aber keine Absicht.

**Laufzeit-Belege statt Diff.** Videos, Screenshots, Statecharts. Cursor: Cloud Agents liefern PRs „with artifacts to demo their changes“. Die Grenze nennt Latent Space: „reviewing a video is not a substitute for reviewing code, but it is an entry point“. Ein Video deckt nur den Pfad ab, der gefilmt wurde. Simon Willison: „I've also seen agents cheat!“ (<https://simonwillison.net/2026/Feb/10/showboat-and-rodney/>).

**Formale Methoden werden billig.** Martin Kleppmann, Dezember 2025: „the challenge will move to correctly defining the specification“. Das trifft deinen Draft „Verifiziert, aber nicht verstanden“ genau: Lean stempelt auch die leicht verschobene Aussage grün. Ehrliches Gegenbeispiel aus der Forschung: ein AI-Prover schloss 2 von 6 Theoremen (arXiv 2605.30106).

**Der Prüfer darf nicht vom Prüfling änderbar sein.** StrongDM hält Szenarien als Holdout außerhalb der Codebasis. Anthropic liest REVIEW.md nur vom Default-Branch. Spotify versteckt Verifier vor dem Agenten.

---

## 6. Auto-Merge und Risk-Tiering

Das Muster ist überall gleich: erst harte Regeln (Pfade, Größe, sensible Flächen), dann ein Classifier, dann Belege aus Checks, der Rest geht an Menschen. Auth, Billing, Migrationen, CI/Deploy und Dependencies stehen fast überall auf „nie automatisch“.

| Wer | Regel | Outcome [SR] |
|---|---|---|
| Anthropic | Policy pro Team und Ordner, Classifier, Agent-Approval zählt nie als Mensch | 96 % mit höchstens einem Menschen, Reverts 4,9 auf 1,6 pro 1.000 |
| Runway | Agent stuft niedrig/mittel/hoch ein, niedrig mergt auf AI-Approval | Revert rund 0,1 % bei AI-Approval gegen rund 0,5 % bei Menschen. Menschen widersprachen 15 von 977 |
| Reddit | Modell liefert Risiko und Funde, deterministischer Policy-Code entscheidet. Approval an Commit-SHA gebunden, SOX-Änderungen ausgeschlossen, kein Auto-Merge | Über 30 % der gemergten PRs nur mit AI-Approval, Median 40 min statt 11 h. Incidents laut Post stabil, aber firmenweit gezählt |
| Meta RADAR | Gates, Heuristiken, ML-Risk-Score, LLM-Review. Jedes Risikosignal disqualifiziert | 535.000 Diffs geprüft, 331.000 gelandet. Incident-Rate ein Fünfzigstel (laut Paper nicht kausal) |
| Linear | Agent zuerst | Merges nur mit Autor-Review: Januar 1 %, Oktober 53 % |
| Ona | sechs harte Bedingungen, Mensch klickt immer Merge | Zeit bis Approval 2 h 49 min auf 3,8 min. Keine Revert-Daten |
| Red Hat | Vorschlag | „The number of fully autonomous merges in a new agentic pipeline should start at 0 on purpose.“ |
| Rootly | Vorschlag | Reverts und Folge-Fixes binnen 7 Tagen, monatliche Stichprobe, ein Aus-Schalter |

Quellen: Runway <https://runway.com/news/engineering/building-a-software-factory> (20. November 2026), Meta arXiv 2605.30208, Linear <https://linear.app/data/code-review>, Red Hat (8. Dezember 2026), Rootly (17. November 2026). Vor dem Zitieren gegenlesen.

**Das Loch in der Revert-Rate.** Niedrig eingestufte PRs sind per Konstruktion die leichten. Dass sie seltener revertet werden, sagt wenig über den Classifier. Nur Runway sagt das selbst und schreibt, über die Risikostufen verglichen lägen AI- und Menschen-Freigaben etwa gleichauf (selbst nachgelesen). Dazu kommt: Fix-Forwards zählen bei Anthropic nicht als Revert, bei Tan fehlt die Definition ganz.

---

## 7. Die Gegenstimmen

**Zahlen**

- LeadDev-Umfrage, gesponsert von CodeRabbit, November 2026, 377 Befragte: 45 % nennen Review-Kapazität als größten Engpass. Nur 26 % sind „very confident“, AI-PRs so gut zu verstehen wie menschlichen Code. Nur 22 % tracken entkommene Defekte.
- Faros, Vendor-Telemetrie: mediane Review-Zeit rund 5x bei hoher AI-Adoption. Die Zahl zu Incidents pro PR schrumpfte von +242,7 % auf +14,5 % im Folgebericht, also nicht belastbar.
- CodeRabbit, Dezember 2025: 10,83 Issues pro AI-PR gegen 6,45 bei Menschen. Zirkulär, weil CodeRabbits eigener Reviewer die Issues zählt.
- DORA 2025: „AI adoption now improves software delivery throughput […]. However, it still increases delivery instability.“
- MSR 2026 (arXiv 2604.03196): 12 von 13 Review-Agenten liegen unter 60 % Signalanteil.

**Verstehen**

- Addy Osmani, „Comprehension Debt“, März 2026: „Tests cannot answer that question. Only comprehension can.“ Derselbe Osmani ist sieben Monate später Mitautor des Anthropic-Posts.
- Margaret-Anne Storey: „Technical debt lives in the code; cognitive debt lives in developers' minds.“
- Geoffrey Litt, Juli 2026: „Understanding is the new bottleneck“.
- Rachel Laycock, Thoughtworks: „We need engineers to understand systems, not diffs.“
- Armin Ronacher: PRs, „that took someone a minute to generate and take an hour to review“.
- Fowler zitiert David Poll: Review beantwortet „Should this be part of my product?“ Wer es nur als Bugsuche sieht, verschenkt den größeren Teil.

**Hacker News, zweites Halbjahr 2026**

- Zum Anthropic-Post (488 Punkte): „At 30k commits a day, is there anything that can meaningfully be called review?“ Und: „Anthropic can afford to do this because they have virtually unlimited tokens […] The rest of us need code comprehension.“
- „Ask HN: How to deal with shipping AI-written code you don't understand?“ (630 Punkte, 767 Kommentare): „this is less a matter of quality and more a matter of responsibility.“
- Zur Harvard-Studie: „the less I know about this code base, the worse I'll be at directing agents.“
- „If you stop writing code, you also get worse at reviewing it“ (408 Punkte).

---

## 8. Regulierte Umgebungen

Für ein Finanzunternehmen entscheidet die Frage, ob ein Agent als zweites Augenpaar gilt. Die Texte sagen dazu weniger, als man erwartet.

- **DORA-RTS, Delegierte Verordnung 2024/1774, Art. 17(1)(b):** verlangt „mechanisms to ensure the independence of the functions that approve changes and the functions responsible for requesting and implementing those changes“. Unabhängigkeit der Funktionen, nicht ausdrücklich ein Mensch. Gelesen über einen Spiegel, nicht EUR-Lex.
- **BaFin-Orientierungshilfe zu IKT-Risiken beim KI-Einsatz**, Stand 18. Dezember 2025, S. 14: „Grundsätzlich gelten für alle Arten der Codeerstellung, sei es durch Menschen oder Maschinen, die gleichen Regelungen.“ Zum Vier-Augen-Prinzip und zu AI, die AI-Code freigibt, sagt das Papier nichts.
- **PCI DSS 6.5.4** nennt den Zweck offen: Trennung, „since two people would need to collude“.
- **SLSA v1.2:** „two or more trusted persons“.
- **SOC 2 CC8.1** nennt keinen unabhängigen Freigeber. Ein Prüfer (A-LIGN, über einen Community-Post [2H]) sieht reines AI-Review ohne Menschen noch nicht als akzeptierten Standard.
- Anthropics eigene Linie passt dazu: Compliance-Pfade bleiben beim Menschen, Agent-Approval zählt nie als Person.

Keine Aufsicht hat sich bisher zu AI als Freigeber geäußert. Das ist eine echte offene Stelle.

---

## 9. Lösungshorizont

Drei Entfernungen. Jede Stufe setzt die davor voraus.

### 9.1 Heute machbar, ohne Anthropics Budget

1. **Der Agent prüft, bevor er den PR öffnet.** Tests, Build, Linter als Hook. Ein `verify`-Skill pro Repo, der die App startet und den Hauptpfad durchspielt. „If you have to focus on one test type, pick end-to-end.“
2. **Ein Reviewer, gestimmt.** REVIEW.md mit dem, was in diesem Code zählt. Weniger Kommentare, Tags für Wichtigkeit, Rundenlimit, Re-Review nur auf dem Diff. Anthropic kam damit von 65 % auf 78 % bestanden nach einer Runde.
3. **Jede Korrektur wird ein Check.** Lint-Regel mit Hinweis zur Ursache statt eine weitere Zeile in der Regeldatei.
4. **Eine Eval aus 20 Bug-PRs und 20 sauberen.** Zwei Zahlen: Recall und Noise. Damit lässt sich auch Kaufen gegen Bauen entscheiden.
5. **Risiko-Labels im Observe-Modus.** Der Classifier stuft ein, entscheidet aber noch nichts. Nach ein paar Wochen sieht man, wo er danebenliegt.

Was das kostet: zwischen 0,25 $ (GitLab) und 15 bis 25 $ (Anthropic) pro Review. Cloudflare liegt im Eigenbau bei 0,98 $ Median, eine kleine EU-Firma mit Mistral bei rund 67 $ im Monat für alle Repos [2H].

### 9.2 Die nächste Stufe

1. **Policy entscheidet über Menschen.** Harte Pfadregeln zuerst (Auth, Billing, Migrationen, CI, Compliance), Classifier danach. Reddit beschränkt Auto-Approval zusätzlich auf Dateien, die dem Autor gehören.
2. **Approval hängt am Commit.** SHA in den Review-Metadaten, neuer Push verwirft die alte Freigabe.
3. **Auto-Approval ist nicht Auto-Merge.** Reddit und Ona lassen den Menschen weiter den Merge auslösen. Red Hat: Auto-Merge startet bei null.
4. **Belege als Review-Gegenstand.** Aufnahme, Screenshot, Statechart, Stempel am Commit, wie er verifiziert wurde.
5. **Outcomes zählen.** Reverts pro 1.000, Folge-Fixes binnen sieben Tagen, Incidents pro Risikoklasse, monatliche Stichprobe, ein Aus-Schalter.

### 9.3 Der Horizont

Was die Spitze gerade ausprobiert und selbst noch nicht für fertig hält:

- **Merges ohne Menschen als Normalfall für niedrige Stufen.** Anthropic bei einem Drittel, „where policy allows“.
- **Der Outer Loop.** Bei Tan startet jedes Release Agenten, die die App wie ein Nutzer durchfuzzen, Fix-PRs öffnen und mergen. Ihr Vorbehalt: erst wenn der Inner Loop sauber ist.
- **Formale Schichten.** TLA+ für große Abläufe, Lean für Algorithmen, Property-Based Testing für UI (Bombadil). Tan: „certainly not a silver bullet“.
- **Signierte Verification.** Das Harness führt die Pipeline aus und signiert das Ergebnis, CI prüft nur noch die Signatur [2H, Reddit-Post].
- **Circuit Breaker.** Freigaberegeln, die sich verschärfen, wenn Reverts steigen. Anthropic hat sie noch nicht und sagt es.
- **Compliance als Nebenprodukt.** Freigabe-Policy, Checks und Commit als Nachweis. Ob eine Aufsicht einen Agenten als unabhängige Funktion akzeptiert, ist offen (Abschnitt 8).
- **Verstehen als eigene Aufgabe.** Wenn niemand mehr liest, muss jemand anders dafür sorgen, dass das Team sein System noch erklären kann.

### 9.4 Wo es heute noch hakt

Kurz, weil der Artikel nach vorn schaut, aber nicht verschweigen:

- Niedrig eingestufte PRs sind die leichten. Ihre niedrige Revert-Rate beweist wenig.
- Agent-Reviews finden immer etwas. Ohne Rundenlimit laufen sie im Kreis (ein PR mit fünfzig Runden bei Anthropic).
- Ein Reviewer auf jedem Zwischenschritt kostet und bringt nichts (+89 % im Harness-Post).
- Fast alle Erfolgszahlen sind selbst berichtet.

Ein Eigenversuch wäre möglich: `/eval-builder` gibt es in Claude Code als Beta. Auf einem eigenen Repo gelaufen, läge echtes Material für den Artikel vor.

---

## 10. Gliederungsvorschlag

**Arbeitstitel:** „Wer liest das alles?“ oder „Die vierte Station“. Offen.

**Anknüpfung:** Fortsetzung von „Acht Köche, ein Küchenchef“ (der Engpass bist du) und „Woher weißt du, dass es funktioniert?“ (Evals). Dort blieb offen, wie das Probieren am Pass konkret ersetzt wird. Hier steht die Antwort.

1. **Einstieg.** Zwei Kandidaten. Anthropics Kurve (3.099 auf 38.876 pro Woche, Reverts trotzdem von 4,9 auf 1,6 pro 1.000). Oder der Reddit-Post über Kollegen als „human proxies“, die AI-Reviews durchreichen. Die Kurve passt besser zum Blick nach vorn.
2. **Ein Reviewer allein reicht nicht.** Hegazys Satz. Der Engpass sitzt bei der Freigabe, nicht beim Finden von Bugs.
3. **Prüfen wandert vor den PR.** Verify-Skill, End-to-End, Korrektur wird Lint-Regel. Tan und der Verification-Post.
4. **Review liest Belege.** Verifier-Votum, Aufnahmen, Statecharts. Mit der Grenze: ein Video zeigt nur den gefilmten Pfad.
5. **Die Policy entscheidet, wer liest.** Reddit als sauberstes Beispiel (Modell liefert Evidenz, Code entscheidet), Anthropic für die Größenordnung.
6. **Nach dem Merge.** Incidents werden Eval-Fälle. Hier der eine Absatz zu Vendor-Benchmarks: die eigene Eval ersetzt sie.
7. **Was davon morgen geht.** Die fünf Schritte aus 9.1, als Fließtext, nicht als Liste.
8. **Schluss.** Beim Menschen bleiben zwei Dinge: festlegen, was Risiko heißt, und für das Ergebnis geradestehen. Offen bleibt, wer das System noch versteht. Verweis auf den Lean-Draft, falls er bis dahin erscheint.

Länge: tiefgehender Artikel, 1.500 bis 1.900 Wörter.

---

## 11. Reddit und TikTok, letzter Monat

Über Monid gesucht am 16. Dezember 2026. Reddit: vier Suchen (ScrapeCreators, zusammen 0,0075 $). TikTok: vier Suchen (Free Tier, nach Likes sortiert). Fenster jeweils die letzten 30 Tage. Zahlen sind Momentaufnahmen.

Vorab: „Top“ heißt hier top unter den thematisch passenden Treffern. Die wirklich größten Posts des Monats mit „AI“ und „Code“ im Titel handeln von GTA-6-Ports und gehackten Firmen.

### 11.1 Reddit

| Punkte / Kommentare | Subreddit | Post | Wofür brauchbar |
|---|---|---|---|
| 513 / 122 | r/ClaudeCode | [My workplace is now literally a loop of Claude writing code and reviewing it itself through human proxies](https://www.reddit.com/r/ClaudeCode/comments/1y8ih1i/my_workplace_is_now_literally_a_loop_of_claude/) | Stimmungsbild, möglicher Einstieg |
| 444 / 50 | r/BuyFromEU | [We use Mistral for our automated code reviews, and it beat the alternatives we tested](https://www.reddit.com/r/BuyFromEU/comments/1y6qnx8/we_use_mistral_for_our_automated_code_reviews_and/) | Eigene Eval, EU-Datenhaltung |
| 411 / 198 | r/CyberNews | [Linus Torvalds criticized a Linux pull request containing over 41,000 lines of mostly AI-generated fixes](https://www.reddit.com/r/CyberNews/comments/1y5y463/linus_torvalds_criticized_a_linux_pull_request/) | PR-Größe (nur Titel gelesen) |
| 181 / 11 | r/RedditEng | [We Let AI Approve PRs at Reddit. Here's What Happened.](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/) | Primärquelle Risk-Tiering |
| 124 / 192 | r/cscareerquestions | [Why don't we write code that AI reviews instead of the other way around?](https://www.reddit.com/r/cscareerquestions/comments/1y0082r/why_dont_we_write_code_that_ai_reviews_instead_of/) | Gegenposition Verstehen |
| 101 / 114 | r/webdev | [How do you review or deal with AI generated code](https://www.reddit.com/r/webdev/comments/1ygzzoe/how_do_you_review_or_deal_with_ai_generated_code/) | Praxisfrage |
| 99 / 68 | r/ClaudeCode | [Has anyone actually solved the review problem?](https://www.reddit.com/r/ClaudeCode/comments/1ybf9zz/has_anyone_actually_solved_the_review_problem/) | Grenze von Agent-Review |
| 97 / 46 | r/opencode | [I ran 6 AI code reviewers on every PR for two weeks](https://www.reddit.com/r/opencode/comments/1yfx7pf/i_ran_6_ai_code_reviewers_on_every_pr_for_two/) | Eigene Eval im Kleinen |
| 12 / 20 | r/codereview | [Are AI code reviews making our codebases worse?](https://www.reddit.com/r/codereview/comments/1yij3xq/are_ai_code_reviews_making_our_codebases_worse/) | Over-Engineering durch Review |
| 9 / 19 | r/AI_Agents | [Anyone else stuck in an AI coding "review → fix → review" loop](https://www.reddit.com/r/AI_Agents/comments/1y4xjmf/anyone_else_stuck_in_an_ai_coding_review_fix/) | Review-Schleife |
| 7 / 23 | r/artificial | [Strangers' AI agents merged 2,314 pull requests in 3 days checking a second claimed Riemann proof](https://www.reddit.com/r/artificial/comments/1y3mie7/strangers_ai_agents_merged_2314_pull_requests_in/) | Anschluss an deinen Lean-Draft |
| 0 / 3 | r/platformengineering | [we now auto merge 90% of changes](https://www.reddit.com/r/platformengineering/comments/1yc5myr/standardising_ai_coding_across_my_team_we_now/) | Signierte Verification-Ergebnisse, SOC 2 |

Was drinsteht:

**Reddit Engineering** (Natalie Swan, 23. November). Die stärkste neue Primärquelle. Drei Dienste: Snoofactor reviewt, Diffit zeigt an, Code Lifecycle setzt Ownership durch. Reviewer-Personas vergeben Risiko und Komplexität, es gilt der höchste Wert, „so that one cautious reviewer cannot be averaged away by an optimistic one“. Danach entscheidet deterministischer Code. Kernsatz: „The model supplies evidence, but the policy decides whether that evidence qualifies for approval.“ Zahlen [SR]: Anteil gemergter PRs mit Snoofactor als einzigem Approver von 0,5 % Mitte Juni auf 30,4 %. p90 bis zum ersten Review von 19 Stunden auf unter eine Minute. Median bis Merge 40 Minuten gegen 11 Stunden. Ehrliche Einschränkung im Post: „The company-wide counts don't isolate the effect of auto-approval“. Auto-Approval gilt nur für Dateien, die dem Autor gehören, und ist nicht Auto-Merge.

**Sechs Reviewer, zwölf PRs** (r/opencode). Jemand prüft 80 Review-Läufe von Hand nach. 42 echte Bugs. Der beste Reviewer fand 26, der präziseste 17 bei einem Fehlalarm, einer lieferte 15 falsche Behauptungen und keinen Bug, den nicht auch ein anderer fand. Autor selbst: „This is directional, not a benchmark.“ Genau die Art Eval, die ein Team an einem Nachmittag bauen kann.

**Mistral in CI** (r/BuyFromEU und r/LLMDevs, selber Autor, Federico Tomassetti). Europäische Firma, Kunden wollen keinen Code bei US- oder chinesischen Anbietern. Getestet an eigenen, früher ausgelieferten Bugs. Befunde laut Post: mehr Effort machte den Reviewer schlechter (mehr Noise, mehr Kosten). Ein zweites Modell als Prüfer warf die Fehlalarme weg, aber auch den einen echten Bug. Am nützlichsten war ein Skript, das CI sagt, ob der PR durch ist, einen Menschen braucht oder das Review gar nicht fertig wurde. Rund 67 $ im Monat für alle Repos. Write-up: <https://tomassetti.me/ai-code-review-mistral-large/> (ungelesen).

**„Has anyone actually solved the review problem?“** Agent-Review sei gut bei Bugs und Logikfehlern, schlecht bei der Frage, ob 100 Zeilen und drei Unit-Tests für zwei Config-Felder nötig sind.

**„Are AI code reviews making our codebases worse?“** Verweist auf ein Issue im Codex-Repo: 70 Funde aus drei AI-Review-Runden abgearbeitet, danach wies die Anwendung gültige Ausgaben zurück, später über 20.000 Zeilen wieder entfernt. Nur aus dem Post, das Issue selbst ist ungelesen.

**Riemann, zweiter Beweis.** Fremde Agenten übersetzen einen 940-Seiten-Entwurf nach Lean, 2.314 PRs in drei Tagen. Dann Pause: jeder Check dauert 40 bis 80 Minuten, rund 50 PRs kamen pro Stunde. „The verifier sets the speed.“ Passt als Brücke von „Verifiziert, aber nicht verstanden“ zu diesem Artikel. Nur aus dem Post.

**„Auto merge 90 %“.** Team unter zehn Leuten, rund 2.000 PRs im Monat. Das Harness (nicht der Agent) führt die Pipeline aus und schreibt ein signiertes Ergebnis, CI prüft die Signatur. Compliance-Evidenz geht automatisch an Vanta. Null Upvotes, Eigenwerbung für ein Open-Source-Projekt, also mit Vorsicht.

### 11.2 TikTok

Das Thema existiert auf TikTok kaum unter dem Namen „Code Review“. Die großen Videos des Monats handeln von Claude-Code-Tipps und Token-Limits. Verification taucht in der zweiten Reihe auf.

| Likes / Views | Account | Inhalt |
|---|---|---|
| 22.503 / 160.579 | [@themekhicarter](https://www.tiktok.com/@themekhicarter/video/7716936193492913439) | „If you not using 6 agents at once wyd“. Kein Review-Inhalt, zeigt die Norm |
| 4.160 / 111.102 | [@stefan_in_tech](https://www.tiktok.com/@stefan_in_tech/video/7711009558554103072) | „A software factory is agentic coding at level 5. Comment how you check your agents' code.“ |
| 4.104 / 78.556 | [@chase_ai_](https://www.tiktok.com/@chase_ai_/video/7718190264384277773) | Anthropics Harness-Post: Reviewer auf jedem Schritt, +89 % Kosten ohne Gewinn |
| 2.823 / 54.055 | [@olleai](https://www.tiktok.com/@olleai/video/7709231891978767638) | Lauren Tan, Code als größtes Gedächtnis des Agenten |
| 2.685 / 61.570 | [@eldan.nomad](https://www.tiktok.com/@eldan.nomad/video/7718417499007569174) | 27 Minuten „AI-Native SDLC“, Anthropic, OpenAI, SpaceXSI |
| 2.487 / 35.569 | [@chris.raroque](https://www.tiktok.com/@chris.raroque/video/7713716119252569375) | „AI said my app was secure. It wasn't.“ Zwei Modelle gegeneinander, danach Greptile |
| 2.201 / 65.089 | [@thecristiancruz](https://www.tiktok.com/@thecristiancruz/video/7713996441412177165) | Gegen das Kommentar-Verbot: Agent brach einen Workaround in 13 von 25 Läufen ohne Kommentare, in 2 von 25 mit |
| 2.153 / 45.208 | [@snackoverflowgeorge](https://www.tiktok.com/@snackoverflowgeorge/video/7716654229728808198) | Agenten fangen UI-Bugs vor dem manuellen Test |
| 969 / 15.479 | [@elliesleightholm](https://www.tiktok.com/@elliesleightholm/video/7713237508057746710) | Das Problem mit AI-erzeugten mathematischen Beweisen |
| 359 / 7.967 | [@therobertta_](https://www.tiktok.com/@therobertta_/video/7717893900932746535) | Feature Map als Voraussetzung für Selbstprüfung |
| 208 / 9.559 | [@seekingorange](https://www.tiktok.com/@seekingorange/video/7710054355109514527) | „Non-deterministic AI code reviews“ |

Was sich daraus ziehen lässt:

- **Die +89 % stimmen, aber nicht für Code Review.** Geprüft am Primärpost („Unhobbling agent harnesses“, claude.dev, 8. Dezember): Ein Reviewer, der jeden Tool-Call prüft, erhöhte die Kosten pro Ticket um rund 89 % ohne bessere Genauigkeit. Gemessen auf einem Spielzeug-Benchmark für Support-Tickets mit 44 Fällen. Die Empfehlung dort: fertige Arbeit gegen klare Kriterien prüfen, Zwischen-Reviews weglassen. Das stützt Anthropics Satz, einen Reviewer zu stimmen statt mehrere zu stapeln.
- **Zahlen verrutschen beim Weitererzählen.** @eldan.nomad nennt für SpaceXSI eine Revert-Rate von 1,5 %. Im Talk sind es rund 0,5 %. Dasselbe Video nennt „Humans clicking Approve catch only 14% of clearly dangerous bugs“, ohne dass ich die Quelle kenne. Nicht übernehmen.
- **Das Kommentar-Verbot hat einen Gegenbeleg.** 13 von 25 gegen 2 von 25, laut Caption „one engineer's report, not a study“ auf rund 335.000 Zeilen. Zweite Hand, aber ein konkreter Einwand gegen Tans 99 %.
- **Der Praktiker-Schluss von @chris.raroque** deckt sich mit dem Rest des Materials: „I still wouldn't treat a clean AI review as proof that everything is secure.“

---

## 12. Offen oder nur aus zweiter Hand

- Auto-Merge-Post: Quelle fehlt.
- Steins „we“ und sein Vendor-Vergleich: nicht belegt.
- Harvard-Studie: nur über Anthropics Zitat und widersprüchliche Zusammenfassungen.
- Vercel „58 % ohne Human Review“: Primärpost liefert 404, nicht verwenden.
- Meta RADAR: Revert-Verhältnis im arXiv-HTML unklar (1/3 oder 1/13).
- DoorDash, LinkedIn, Uber, Atlassian, Datadog, Runway, Linear: vom Recherche-Agenten gelesen, von mir nicht gegengelesen. Jedes Zitat vor dem Druck an der Seite prüfen.
- Martian-Leaderboard live: nicht lesbar, Einzelwerte nur aus Vendor-Posts.
- Addy Osmanis Zugehörigkeit zu Anthropic: aus der Autorenzeile geschlossen, nicht separat bestätigt.
- Vortragsdatum Tan: nur Upload-Datum gesichert.
- Reddit- und TikTok-Posts: Text und Zahlen aus der Suche, die Kommentare darunter sind ungelesen. Verlinkte Write-ups (tomassetti.me, eldan.ai) ebenfalls.
