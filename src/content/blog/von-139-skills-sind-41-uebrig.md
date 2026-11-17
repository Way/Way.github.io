---
title: 'Von 139 Skills sind 41 übrig'
language: de
draft: true
description: 'Ich habe Claude Code das eigene Setup prüfen lassen. Ein Plugin kam auf 32.578 Nutzungen und hatte einen leeren Datenordner. Was ich abgeschaltet habe, was bleibt, und warum der teurere Teil nicht in der Konfiguration steckt.'
pubDate: '2026-11-17'
ressort: 'agenten-engineering'
kicker: 'Aufräumen'
glance:
  - '`/doctor` prüft das eigene Setup: ungenutzte Skills und Plugins, Hooks, veraltete Zeilen in der CLAUDE.md. Es liest zuerst nur und ändert nach einem Ja.'
  - 'Ein Nutzungszähler zählt Aufrufe, keine Absicht. Ein Plugin kam auf 2.709 Nutzungen, fast alle von einem Hook, der bei jedem Skill-Aufruf mitlief.'
  - 'Skills, die dem Modell erklären, wie man arbeitet, brauche ich kaum noch. Skills, die ihm sagen, was bei mir gilt, bleiben.'
stat:
  value: '41'
  text: 'von 139 installierten Skills sind noch aktiv. Der Rest ist ausgeschaltet, nicht gelöscht.'
visualTheme: 'cockpit'
prompt: 'Welche Skills, Plugins und Regeln braucht ein Coding-Agent noch, wenn das Modell die Arbeitsweise selbst beherrscht, und woran erkenne ich, was wirklich benutzt wird?'
tags:
  [
    'AI',
    'Claude Code',
    'Skills',
    'Plugins',
    'Harness',
    'Kontext',
  ]
---

32.578 Nutzungen standen beim Codex-Plugin in meiner Claude-Code-Statistik. Der Ordner, in dem das Plugin seine Aufträge ablegt, war leer. Gezählt hatte der Zähler die Hooks, die es bei jedem Sessionstart, jedem Sessionende und jedem Stop von selbst auslöst.

Gefunden habe ich das nicht selbst. Ich wollte eigentlich nur meine globale `CLAUDE.md` so clean und kompakt wie möglich bekommen und habe dafür `/doctor` laufen lassen, den Befehl, mit dem Claude Code das eigene Setup prüft. Der Lauf liest zuerst nur: Installation, Version, Settings, bei mir die letzten 50 Sessions aus 25 Projekten. Dann schlägt er vor, und geändert wird erst nach einem Ja.

## Was nach einem Lauf auf dem Tisch lag

In `~/.claude/skills` lagen 139 Skills. 70 davon hatte ich irgendwann schon abgeschaltet, 69 waren aktiv. Von diesen 69 waren 28 seit über dreißig Tagen nicht gelaufen, acht davon noch nie.

Die Skill-Liste, die das Modell in jeder Anfrage mitliest, hat ein Budget. Wird sie zu lang, verlieren Einträge ihre Beschreibung. Bei mir standen Dutzende Skills nur noch mit Namen da, und nach einem Namen wie `qa-only` wählt kein Modell gut aus. Die ungenutzten Skills haben also nicht nur Platz gekostet, sie haben die genutzten schlechter auffindbar gemacht.

Dazu kamen zwei Funde, nach denen ich nicht gefragt hatte. Ein Hook in einem anderen Projekt ist in 94 von 94 Läufen fehlgeschlagen, bei jeder Dateiänderung, und hat jedes Mal gut 800 Zeichen Fehlermeldung in die Session gekippt. Ich habe es nicht gemerkt. Und ein Hook, den ich selbst gebaut habe, hängt vor jeden Bash-Aufruf rund 760 Zeichen Hinweise.

## Ein Zähler zählt Aufrufe, keine Absicht

Das Expo-Plugin kam auf 2.709 Nutzungen. Der letzte Skill, den ich daraus aufgerufen habe, lag siebzig Tage zurück. Fast alles andere stammte von einem Hook, der bei jedem Skill-Aufruf einen Node-Prozess startet, egal zu welchem Plugin der Skill gehört. Mitgebracht hat das Plugin 24 Einträge für die Skill-Liste und eine MCP-Verbindung, an der ich nicht angemeldet war.

Wer nur auf die Zahl schaut, hält Codex für das meistgenutzte Plugin im ganzen Setup. Ich hätte es auch getan.

Bei superpowers liegt es anders, und das ist der unbequemere Fall. Brainstorming habe ich 192 Mal aufgerufen, systematisches Debugging 195 Mal. Die Skills waren im Einsatz. Nur schreibt das Plugin bei jedem Sessionstart gut 3.500 Zeichen Anweisung in den Kontext, 68 Mal in den 50 Sessions, und darin steht dieser Satz: „If you think there is even a 1% chance a skill might apply to what you are doing, you ABSOLUTELY MUST invoke the skill.“ Ich lese ihn als Rest aus einer Zeit, in der ein Modell einen Skill übersehen hat, wenn niemand es daran erinnert hat.

superpowers hatte seine Zeit und seine Daseinsberechtigung. Doch inzwischen handeln und steuern sich die Frontier-Modelle selbst besser und vor allem effizienter. Das Plugin ist bei mir deinstalliert. Den Anstoß gab ein Video von Chase AI, [„STOP Using These Claude Code Plugins (You're Nerfing Yourself)“](https://www.youtube.com/watch?v=rLdgRGJDPx0).

## Wie man arbeitet, weiß das Modell

In Anthropics [Artikel über Harness-Design](https://www.anthropic.com/engineering/harness-design-long-running-apps) steht ein Satz, der mich nicht mehr loslässt: „Every component in a harness encodes an assumption about what the model can't do on its own, and those assumptions are worth stress testing, because they can quickly go stale as models improve.“ Ein Skill ist so eine Komponente. Ein Plugin auch, und jede Zeile in der `CLAUDE.md`.

Meine Vermutung inzwischen: Bei den Top-Modellen kannst du heute eigentlich auf alles davon verzichten. Die Modelle handeln es selber, in der Regel sogar besser, schneller, kosteneffizienter und mit weniger Tokenverbrauch.

„Auf alles“ stimmt nicht ganz, das hat der Lauf auch gezeigt. Die 41 Skills, die übrig sind, haben etwas gemeinsam. Keiner davon erklärt dem Modell, wie man plant oder debuggt. Sie sagen ihm, was bei mir gilt: wie eine Karte durch unser Board läuft, wo welches Repo liegt, und dass vor einem Release erst der Stand auf Testing gegen Produktion geprüft wird. Das kann kein Modell wissen, egal wie gut es ist.

Dieselbe Frage habe ich an die `CLAUDE.md` gestellt, Zeile für Zeile: Würde das Modell es ohne diese Zeile falsch machen? Ein Block mit zwölf Schreibregeln ist rausgeflogen. An seiner Stelle steht eine Zeile, die ich von [Matt Pocock](https://www.youtube.com/shorts/I12Mf8KBT1I) habe:

```
When reporting information to me, be extremely concise and sacrifice grammar for the sake of concision.
```

Geblieben ist, was sich nicht erraten lässt (eine Eigenheit unseres Git-Hostings zum Beispiel, die aus einer Kartennummer einen falschen Link macht). Die Datei hat jetzt 2.637 Zeichen statt 3.888.

## Der teurere Teil bin ich

Claude Code zeigt unter `/usage`, woran der Verbrauch hängt. „Turn off skills you don't use“ stand bei mir bei 12 %. Darüber standen Zeilen, die nichts mit Konfiguration zu tun haben. „Start fresh when you switch tasks“: 72 %. „Review sessions active over many hours“: 53 %, gemeint sind Sessions mit Anfragen in acht oder mehr verschiedenen Stunden. „Run fewer sessions at once“: 38 %, bei mir bis zu neun gleichzeitig. (Die Anteile überschneiden sich offenbar, sonst kämen sie nicht auf über hundert.)

Die Skills auszuschalten war ein Ja auf eine Rückfrage, und es lässt sich mit einer Zeile zurückdrehen, weil nichts gelöscht ist. Weniger Sessions gleichzeitig offen zu haben, ist eine Gewohnheit. Dafür gibt es keinen Befehl.

Was ich nicht weiß: ob die Ergebnisse ohne die Prozess-Skills schlechter werden. Gemessen habe ich heute Kontext, keine Qualität.
