---
titel: Fachbegriffe Wirtschaftsinformatik
---

Allgemeine, einfache Erklärungen zu Excel, nicht aus den Folien. Sobald das Tutorium etwas anders nennt, wird die Erklärung angepasst.

## Zellbezug
auch: Zellbezüge, Bezug, Bezüge
Die Adresse einer Zelle in einer Formel, z. B. `B2` (Spalte B, Zeile 2). Ändert sich die Zelle, rechnet die Formel neu.

## relativer Bezug
auch: relative Bezüge, relativen Bezug
`B2` ohne Dollarzeichen. Er wandert beim Kopieren mit.

## absoluter Bezug
auch: absolute Bezüge, absoluten Bezug
`$B$2` mit zwei Dollarzeichen. Er bleibt beim Kopieren gleich, z. B. für einen Steuersatz.

## gemischter Bezug
auch: gemischte Bezüge, gemischten Bezug
Nur ein Teil ist fest: `$B2` hält die Spalte, `B$2` die Zeile.

## Bereich
auch: Zellbereich, Summenbereich
Ein Rechteck aus Zellen, z. B. `B2:C7` („B2 bis C7“).

## Argument
auch: Argumente, Argumenten
Eine Angabe in den Klammern einer Funktion. Im deutschen Excel trennt man Argumente mit Semikolon: `=KGRÖSSTE(E2:E7;2)` hat zwei.

## Mittelwert
auch: Durchschnitt
Summe geteilt durch Anzahl. Ein einzelner sehr großer Wert zieht ihn stark nach oben.

## Median
Der mittlere Wert der sortierten Liste. Bei gerader Anzahl der Durchschnitt der beiden mittleren. Ausreißer stören ihn kaum.

**Beispiel:** 3, 5, 100 hat den Median 5, aber den Mittelwert 36.

## Ausreißer
Ein Wert, der weit von allen anderen entfernt liegt, z. B. ein Gehalt von 11.000 € unter lauter Gehältern um 2.300 €.

## Zirkelbezug
Eine Formel, die sich selbst mitrechnet, z. B. `=SUMME(A1:A5)` in der Zelle A5. Excel meldet dann einen Fehler.
