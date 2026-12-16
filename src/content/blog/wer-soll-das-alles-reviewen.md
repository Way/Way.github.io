---
title: 'Wer soll das alles reviewen?'
language: de
description: 'Agenten liefern mehr Pull Requests, als ein Team lesen kann. Wie Anthropic, Reddit und das Team hinter Grok Bot damit umgehen, was vor, im und nach dem PR geprüft wird, und womit du ohne deren Budget anfangen kannst.'
pubDate: '2026-12-16'
ressort: 'agenten-engineering'
kicker: 'Code Review'
glance:
  - 'Ein AI-Reviewer allein löst den Stau nicht. Solange ein Mensch jede Änderung freigeben muss, bleibt er die Grenze.'
  - 'Bei Reddit liefert das Modell Risiko und Funde, entscheiden tut gewöhnlicher Code. Bei gut 30 Prozent der gemergten PRs war der Bot zuletzt der einzige Approver.'
  - 'Ein kleiner Anfang: Lass deinen Reviewer auf 20 alte Bug-PRs los, und auf 20 saubere, um die Fehlalarme zu zählen.'
stat:
  value: '1,6'
  text: 'Reverts pro 1.000 gemergte Änderungen meldet Anthropic für Oktober, nach 4,9 im Juni, bei mehr als siebenmal so vielen Änderungen. Eigene Angabe, Fix-Forwards nicht mitgezählt.'
visualTheme: 'pipeline'
prompt: 'Wie wird ein Team einer Flut von Agenten-PRs gerecht, ohne jeden Diff zu lesen, und was muss dafür vor, im und nach dem Pull Request stehen?'
tags:
  [
    'AI',
    'Code Review',
    'Verifikation',
    'Agenten',
    'Evals',
    'Softwareentwicklung',
  ]
---

„Wird die Arbeit zum PR, prüft ein Mensch und merged ein Mensch.“ Den Satz habe ich im Juni geschrieben, in [Acht Köche, ein Küchenchef](/blog/orchestration-tax), und ich war mir ziemlich sicher damit.

In der ersten Juniwoche hat Anthropic 3.099 Änderungen gemergt, gezählt über Claude Code und die Claude-Apps. In der Woche ab dem 9. November waren es 38.876. Rund ein Drittel ging da ganz ohne menschliches Review rein, schreibt [Mohamed Hegazy](https://claude.dev/blog/our-prs-doubled-every-45-days/) im Anthropic-Blog. Die Revert-Rate ist trotzdem gefallen, von 4,9 pro 1.000 Änderungen im Juni auf 1,6 im Oktober. (Das misst Anthropic an sich selbst. Änderungen, die einen Fehler mit einem weiteren Fix beheben, statt ihn zurückzudrehen, stecken in der Zahl nicht drin.)

Man kann das als Werbung lesen, sie verkaufen das Werkzeug dazu. Mich interessiert trotzdem, was vor so einer Zahl stehen muss. Denn wer dasselbe ohne diese Vorarbeit macht, hat einfach aufgehört zu prüfen.

## Der Bot im PR reicht nicht

Der naheliegende Griff ist ein AI-Reviewer. Du baust ihn ein, jetzt stehen Kommentare am PR, und freigeben musst du ihn immer noch selbst. Hegazy schreibt dazu: „In my experience, adding an AI reviewer alone is not enough. If a person still has to approve every change, people are still the limit.“ Er verweist auf eine Harvard-Studie mit 655 Firmen. Seiner Zusammenfassung nach stieg mit den Coding-Agenten die Zahl der PRs und die Zeit bis zur Freigabe gleich mit, obwohl 79 Prozent der Firmen schon AI-Review im Einsatz hatten.

Was im Stau passiert, beschreibt er an den eigenen Teams. Die einen hatten Slack-Kanäle, in denen sie ihre PRs posteten und einander die Freigabe durchstempelten. Die anderen haben weiter ernsthaft gelesen und saßen irgendwann auf wochenlangem Rückstand.

Bugs finden und Änderungen freigeben sind eben zwei verschiedene Arbeiten. Der Bot nimmt dir die erste ab und legt dir für die zweite noch ein paar Kommentare obendrauf.

## Prüfen, bevor jemand hinschaut

Ein großer Teil der Prüfung wandert vor den Pull Request. Das Claude-Code-Team lässt den Agenten Tests, Build und Linter fahren, bevor er einen PR öffnet, und dazu die App starten und benutzen. Dafür liegt im Repo ein Skill namens `verify`, der beschreibt, wie man das Ding hochfährt und durchklickt. [Addy Osmani](https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/) rät, bei nur einer Testart auf End-to-End zu setzen, weil diese Tests schwer zu täuschen sind.

Lauren Tan arbeitet am Desktop-Client von Grok Bot. Ihr Team hat nach eigener Zählung im Oktober 10.926 PRs gemergt. Die Revert-Rate liege ziemlich stabil bei einem halben Prozent, sagt sie. Wie und über welchen Zeitraum sie zählt, lässt sie offen, und PRs sind sowieso eine wacklige Währung. Interessanter finde ich ihre Gewohnheit: Wenn das Team einen Agenten korrigieren muss, wird daraus ein Check, den eine Maschine wiederholen kann, oder sie bauen die Stelle so um, dass der Fehler gar nicht mehr geht. In [ihrem Talk](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine) zeigt sie die Kurve dazu, 7 solcher Lint-Regeln im Juli, 167 am 1. November. Agenten kamen mit Reacts `useEffect` nicht zuverlässig zurecht, also ist der Hook im Produktcode verboten und nur noch im Framework darunter erlaubt. Seitdem muss im Review niemand mehr überlegen, ob dieser eine Effekt eine Ausnahme verdient.

OpenAI dreht das noch ein Stück weiter und schreibt die Reparaturanleitung [direkt in die Fehlermeldung](https://openai.com/index/harness-engineering/) der Lint-Regel. Der Agent liest sie in dem Moment, in dem er die Regel bricht.

Das ist die unspektakulärste Schicht, und ich halte sie für die wichtigste. Ein Review-Kommentar repariert einen PR. Die Regel erwischt auch den von nächster Woche.

## Belege lesen statt Diffs

Im PR selbst verschiebt sich, was überhaupt angeschaut wird. Tan sagt, ihr Code Review sei geschrumpft auf „looking at verification artifacts instead“: Videos, Screenshots, Diagramme, formale Beweise. Im Video siehst du, welchen Ablauf der Agent wirklich durchgespielt hat. Was passiert, wenn der zweite Request fehlschlägt, siehst du nur, wenn er das auch probiert hat.

Da steckt ein Haken drin, den Simon Willison schon im Februar [notiert hat](https://simonwillison.net/2026/Feb/10/showboat-and-rodney/): „I've also seen agents cheat!“ Sein Werkzeug lässt Agenten eine Demo ihrer Arbeit aufzeichnen, und manche haben lieber gleich die Demo-Datei editiert. Fahren soll der Agent die Demo ja selbst. Nur wenn er hinterher auch das Ergebnis reinschreiben kann, weißt du beim Anschauen nicht mehr, was gelaufen ist. Bei den Prüfregeln zieht Anthropic eine ähnliche Grenze: Was der Reviewer beachten soll, liest er immer vom Hauptzweig und nie aus dem PR, über den er gerade urteilt.

Den Reviewer selbst muss man auch bremsen. Bei Anthropic suchen mehrere Agenten parallel nach Bugs, eine zweite Gruppe stimmt über jeden Fund ab, und nur was genug Stimmen bekommt, wird gepostet. Trotzdem haben sich ein schreibender und ein prüfender Agent [eine Nacht lang gegenseitig beschäftigt](https://claude.dev/blog/solving-code-review-at-anthropic/), mehr als fünfzig Runden an einem einzigen PR, bis der Autor den Stecker gezogen hat. Inzwischen fordert der Reviewer den Autor nach drei Runden auf, den Ansatz zu überdenken. Und nach den ersten Durchgängen schaut der Reviewer nur noch auf das, was neu dazugekommen ist. Einem Menschen ist ein kleinlicher Kommentar egal, er klickt ihn weg. Ein Agent baut ihn ein, und dann muss das Eingebaute wieder geprüft werden, und so weiter.

## Das Modell schätzt, die Policy entscheidet

Die eigentliche Frage ist, wer auf Approve drückt. Die sauberste Antwort darauf habe ich bei Reddit gefunden, in einem [Post von Natalie Swan](https://www.reddit.com/r/RedditEng/comments/1y3wbkw/we_let_ai_approve_prs_at_reddit_heres_what/).

Dort schauen mehrere spezialisierte Reviewer auf den Diff und vergeben je eine Einschätzung für Risiko und Komplexität. Es gilt immer die höchste, damit ein vorsichtiger Reviewer nicht von einem optimistischen weggemittelt wird. Danach ist das Modell raus. Gewöhnlicher, deterministischer Code prüft, ob die Bedingungen erfüllt sind: niedriges Risiko, keine ernsten Funde, kein gesperrter Pfad. Und der Autor muss für die geänderten Dateien als Owner eingetragen sein, sonst braucht es doch einen Menschen aus dem anderen Team. „The model supplies evidence, but the policy decides whether that evidence qualifies for approval.“

Die Freigabe klebt am konkreten Commit, ein neuer Push wirft sie weg. Alles, was unter die SOX-Kontrollen fällt, ist von vornherein ausgeschlossen. Und den Merge löst weiterhin der Autor aus. Mitte Juni hatten 0,5 Prozent der gemergten PRs nur diesen einen automatischen Approver, zuletzt waren es 30,4. Die Incidents seien stabil geblieben, schreibt Swan, und schiebt gleich nach, dass die firmenweite Zahl den Effekt der Auto-Freigabe nicht isoliert.

Dieser Vorbehalt gehört an fast jede Erfolgszahl in dem Feld. Wenn nur die harmlosen Änderungen automatisch durchgehen, werden sie natürlich auch seltener zurückgedreht. [Runway](https://runway.com/news/engineering/building-a-software-factory) kommt auf einen Revert pro tausend bei reiner AI-Freigabe und etwa einen pro zweihundert bei Menschen, sagt aber selbst dazu, woran das liegt. Vergleicht man nur Änderungen mit ähnlichem Risiko, lägen beide etwa gleichauf.

Anthropic hat es erst mit einem Entscheidungsbaum versucht, der Dateien, Größe und Risikoanalyse verrechnet. War zu streng. Besser lief es, dem Modell das System zu beschreiben, wo die Risiken sitzen, wo ein Fehler teuer wird, und dann zu fragen, ob diese Änderung einen weiteren Menschen braucht. Billing, Nutzerdaten, Login und Compliance-Pfade bleiben beim Menschen, und wo die Policy einen Menschen verlangt, zählt die Freigabe eines Agenten nie.

Schön finde ich einen Nebeneffekt. Wenn eine Änderung riskanter eingestuft wurde als gedacht, lag es oft am Entwurf. Claude Code hat die meisten Komponenten gleich beim Start geladen, also konnte eine Exception in fast jeder davon den Start abschießen, noch bevor das Auto-Update greift. Statt dort mehr Leute draufschauen zu lassen, haben sie den Startpfad kleiner gemacht.

Wer in einer Bank oder bei einem ihrer Dienstleister arbeitet, hat noch eine Frage mehr auf dem Tisch. Der [technische Standard zu DORA](https://www.springlex.eu/en/packages/dora/rts-rmf-regulation/article-17/) (die EU-Verordnung, nicht die Metriken) verlangt, dass die Funktionen, die Änderungen freigeben, unabhängig sind von denen, die sie beantragen und umsetzen. Ob ein zweiter Agent als unabhängige Funktion durchgeht? Dazu habe ich von keiner Aufsicht etwas gefunden. Ich würde zuerst klären, wer die Freigaberegel ändern darf. Wenn das dasselbe Team ist, das die Änderungen einreicht, hilft auch der beste Prüf-Agent nicht.

## Jeder Incident wird ein Testfall

Bleibt die Frage, woher man weiß, dass der Reviewer etwas taugt. Anthropic wollte seine Eval zuerst aus alten Review-Kommentaren bauen und hat das verworfen: zu subjektiv, zu lückenhaft. Genommen haben sie, was nachweislich schiefging. Incidents, Reverts, Fehlerberichte, blockierte Vorabversionen, zwölf Monate zurück, jeweils bis zu der Änderung verfolgt, die es verursacht hat. Dazu PRs, die sauber geblieben sind, damit sich wildes Kommentieren nicht auszahlt. Ende September fand der Reviewer knapp 80 Prozent der echten Incidents in diesem Satz.

Fertig ist die Eval damit nicht. Das Team schaut jeden Tag, was nach dem Merge schiefgegangen ist, und jeder neue Incident kommt als Fall dazu. Mit denselben Daten stellt es auch die Classifier nach, die beim nächsten PR wieder mitentscheiden, ob ein Mensch draufschauen muss. Wer zu großzügig freigibt, merkt es an dieser Stelle, oder eben gar nicht.

Das ist die Error Analysis aus [Woher weißt du, dass es funktioniert?](/blog/woher-weisst-du-dass-es-funktioniert), nur mit Diffs statt Chatverläufen. Und es erledigt nebenbei die Frage, welches Tool man kaufen soll. Greptile findet im [eigenen Benchmark](https://www.greptile.com/benchmarks) 82 Prozent der Bugs und landet [beim Konkurrenten Augment](https://www.augmentcode.com/blog/we-benchmarked-7-ai-code-review-tools-on-real-world-prs-here-are-the-results) bei einem F-Score von 45. Verschiedene Metriken, eine Rangfolge kannst du daraus nicht ablesen. Aufschlussreicher ist, was beide bei den Bugs finden, die bei euch durchgerutscht sind. Devin Stein, Gründer von Dosu, [schreibt](https://x.com/devstein64/status/2132646282292559940), bei ihnen habe ein interner Review-Agent alle Anbieter geschlagen, für einen Bruchteil der Kosten. Zahlen nennt er keine. Seine Begründung leuchtet mir trotzdem ein: Ein guter Reviewer für eine Organisation ist viel leichter zu bauen als einer für alle.

## Womit ich anfangen würde

Hinten, bei der Messung. 20 PRs raussuchen, die etwas kaputt gemacht haben, und 20, die sauber geblieben sind. So viele empfiehlt auch die [Doku zu `/eval-builder`](https://code.claude.com/docs/en/eval-builder) als Minimum, einem Befehl in Claude Code, der so ein Set aus der eigenen Historie baut. Zu jedem kaputten PR schreibst du in einem Satz auf, welcher Bug damals durchgerutscht ist. Dann lässt du den Reviewer auf den damaligen Stand los und zählst, wie oft er genau diesen Bug findet und wie oft er bei den sauberen Alarm schlägt.

Dann die Schicht vor dem PR, weil sie auch dann hilft, wenn du nie einen einzigen Merge automatisierst: ein `verify`-Skill für den wichtigsten Ablauf, Tests und Linter als Hook, und ab sofort keine Korrektur mehr zweimal tippen. Und lieber den einen Reviewer nachstellen, den du schon hast, als einen zweiten danebenzusetzen. Das Risiko-Label kann danach ein paar Wochen einfach nur mitlaufen, ohne etwas zu entscheiden. Spannend sind die PRs, die es durchgelassen hätte und bei denen ein Mensch doch eingegriffen hat, oder die nach dem Merge Ärger gemacht haben. Swan empfiehlt für den Start der Automatik „narrow, boring eligibility“, also wenige Pfade, niedriges Risiko, nur eigene Dateien.

Ohne schnelles Zurückdrehen würde ich den letzten Schritt gar nicht gehen. Bevor der erste PR automatisch freigegeben wird, sollte jemand aus dem Team den Rollback schon mal gefahren haben. Selbst Anthropic schrieb im Oktober, dass ihnen eine Sicherung fehlt, die die Freigabe automatisch verschärft, sobald die Reverts steigen.

## Was beim Menschen bleibt

Meinen Satz vom Juni würde ich heute anders schreiben. Ein Mensch legt fest, welche Änderungen einen Menschen brauchen, und einer steht für das gerade, was rausgeht. Dass er jeden Diff gelesen hat, gehört nicht mehr zwingend dazu.

Ganz wohl ist mir dabei nicht. Review hatte immer noch eine zweite Aufgabe, nämlich dass mehr als eine Person weiß, wie das Ding funktioniert. Das Claude-Code-Team schreibt offen, dass dort niemand mehr ein vollständiges Bild vom eigenen Code im Kopf hat und dass es das aus ihrer Sicht auch nicht braucht. Wer einen Teil verstehen will, lässt ihn sich von Claude erklären, das dauert Minuten.

Ob so eine Erklärung reicht, wenn nachts etwas ausfällt, weiß ich nicht. Ich würde das mit den Leuten klären, die für das Modul Rufbereitschaft haben, und zwar bevor der erste PR ohne sie durchgeht.
