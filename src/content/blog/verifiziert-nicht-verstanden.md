---
title: 'Verifiziert, aber nicht verstanden'
language: de
draft: true
description: 'Der Riemann-Beweis besteht die Lean-Prüfung, und die Mathematik beginnt erst, ihn zu lesen. Was „verifiziert“ beantwortet, was nicht, und was das für Pull Requests von Agenten heißt, die grün durch die CI laufen.'
pubDate: '2026-11-27'
ressort: 'agenten-engineering'
kicker: 'Verifikation'
glance:
  - 'Lean hat den Riemann-Beweis maschinell geprüft, Mathlib bestätigt die kanonische Aussage. Die Logik dahinter beginnen Mathematiker erst zu lesen.'
  - 'Ein grüner Lean-Check beantwortet, ob es stimmt. Wer es erklären kann, beantwortet er nicht.'
  - 'Bei Agenten-PRs mit grüner CI steckt dieselbe Lücke, nur mit einem schwächeren Prüfer. Das Verstehen war bisher ein Nebenprodukt des Reviews.'
stat:
  value: '90 %'
  text: 'unveröffentlichter Physik-Probleme löst GPT-6 „Astra“ laut einem Ars-Bericht, für die Fachleute etwa einen Tag brauchen. Zweite Hand, aus dem AI-Briefing vom 27. November.'
visualTheme: 'signal'
prompt: 'Was ist eine maschinell geprüfte Lösung wert, wenn niemand ihren Weg versteht, und was folgt daraus für das Review von Agenten-Output?'
tags:
  [
    'AI',
    'Mathematik',
    'Lean',
    'Verifikation',
    'Agenten',
    'Review',
  ]
---

Levent Alpöge, Mathematiker bei Anthropic, hat mit Claude einen Beweis der Riemann-Vermutung erzeugt. So schildert es [Ars Technica](https://arstechnica.com/ai/2026/11/whats-going-on-with-the-riemann-hypothesis/) gut eine Woche nach dem Bekanntwerden. Der Beweis liegt in zwei Formen vor. Einmal als Lean-Code, ein Format, das ein Beweisassistent Schritt für Schritt maschinell nachrechnet. Und einmal als Beschreibung der Logik dahinter, die Mathematiker laut Ars gerade erst zu durchdringen beginnen.

Das Mathlib-Projekt bestätigt außerdem, dass der Lean-Code exakt die kanonische Formulierung der Vermutung beweist.

## Was geprüft ist

In dieser Bestätigung stecken zwei Dinge, so lese ich sie. Der Beweis hält, und er beweist die Aussage, die gemeint war. Das zweite ist bei maschinell erzeugten Beweisen keine Kleinigkeit: Lean würde auch den Beweis einer leicht verschobenen Aussage grün stempeln. Dass die Formulierung mit der kanonischen abgeglichen ist, schließt genau diese Lücke.

Mehr schließt es nicht. Das AI-Briefing vom 27. November stellt die Frage selbst: „Was ist ein Beweis wert, dessen Weg niemand nachvollziehen kann?“ Für die Frage, ob die Vermutung stimmt, offenbar alles. Die Sorge des Fachs, auch in einem offenen Brief formuliert, sitzt woanders. Ein Lean-verifizierter Beweis liefert das Ergebnis, aber nicht zwingend die neuen Werkzeuge und Ideen, die jahrelange menschliche Beweisarbeit bisher immer mitproduziert hat. Beweisarbeit hat zwei Dinge auf einmal hergestellt, das Ergebnis und das Handwerkszeug für das nächste Problem. Hier kommt nur das erste an.

Interessant ist Alpöges Vorgehen. Er brachte eigene Einsichten ein, ließ Claude zuerst eine vereinfachte Spielzeugform bearbeiten und dirigierte es dann zur vollen Tragweite. Das klingt nach Anleiten, nicht nach Prompten, und wer so arbeitet, hat vom Weg vermutlich mehr im Kopf als jemand, der nur das Ergebnis bekommt. Ob Alpöge den Beweis am Ende selbst versteht, geht aus dem, was ich gelesen habe, nicht hervor.

## Dasselbe Loch, schwächerer Prüfer

Jeder Agent, der einen Pull Request mit grüner CI abliefert, steckt in derselben Lage. Lean ist die stärkste Form von „geprüft“, die es gibt: jeder Schritt maschinell nachgerechnet, kein Ermessen. Ein Testlauf deckt die Fälle ab, an die jemand gedacht hat. Beide sagen dir, ob es stimmt, soweit sie reichen. Keiner sagt dir, warum.

Im Review steckten bisher zwei Aufgaben. Prüfen, ob die Änderung funktioniert, und beim Lesen verstehen, wie. Die erste übernehmen CI und Evals immer besser, ich habe darüber in [Woher weißt du, dass es funktioniert?](/blog/woher-weisst-du-dass-es-funktioniert) geschrieben. Die zweite hing am Menschen, der liest. **Wenn niemand mehr liest, weil alles grün ist, fällt sie weg, ohne dass es jemand beschließt.**

Aus denselben Tagen kommt ein zweiter Fall. GPT-6 „Astra“ löst laut Ars rund 90 Prozent unveröffentlichter Physik-Probleme, für die Fachleute etwa einen Tag brauchen. Das Briefing fasst zusammen, die Frage verschiebe sich vom Können zum Verstehen der Lösungswege. Verstehen zu prüfen kostet bisher Menschen mit Zeit. Wie das mit der Geschwindigkeit der Maschinen mithalten soll, weiß ich nicht.

Meine These: Verstehen hört auf, ein Nebenprodukt der Arbeit zu sein, und wird eine Aufgabe, die jemand bewusst übernehmen muss. In der Mathematik wird sich das gerade sortieren. In einem Team könnte es heißen, dass ein Review nach dem Merge erklärt, warum die Änderung funktioniert, statt nur abzunicken. Ob Teams dafür Zeit einplanen, solange die CI grün ist, bezweifle ich.
