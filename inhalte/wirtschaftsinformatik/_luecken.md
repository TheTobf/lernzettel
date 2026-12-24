---
titel: Lückentexte Wirtschaftsinformatik
---

Excel-Grundlagen aus allgemeinem Wissen, nicht aus den Folien. Bitte mit dem Tutorium abgleichen.

## Excel: Bezüge
lesen: extra-excel-bezuege-funktionen

- Ein Bezug ohne Dollarzeichen wie `B2` heißt {{relativer Bezug|relativ}} und wandert beim Kopieren mit.
- Ein Bezug wie `$B$2` heißt {{absoluter Bezug|absolut}} und bleibt beim Kopieren gleich.
- Ein Bezug wie `$B2` oder `B$2` heißt {{gemischter Bezug|gemischt}}.
- Bei `$B2` bleibt die {{Spalte}} fest, bei `B$2` die {{Zeile}}.
  > Das Dollarzeichen ist eine Stecknadel: Es pinnt, was direkt dahinter steht.
- Mit der Taste {{!F4}} wechselt man in einer Formel zwischen den Bezugsarten.
- Im deutschen Excel trennt man die Argumente einer Funktion mit einem {{Semikolon|Strichpunkt|;}}.
- In `B2:C7` bedeutet der Doppelpunkt „{{bis}}“.

## Excel: Funktionen
lesen: extra-excel-bezuege-funktionen

- Der mittlere Wert einer sortierten Liste heißt {{Median}}.
- Summe geteilt durch Anzahl berechnet die Funktion {{!MITTELWERT}}.
- Den zweitgrößten Wert liefert die Funktion {{!KGRÖSSTE}}, den drittkleinsten {{!KKLEINSTE}}.
- Zellen mit einer Bedingung zählt man mit {{!ZÄHLENWENN}}, mit mehreren Bedingungen mit {{!ZÄHLENWENNS}}.
- Werte mit einer Bedingung addiert man mit {{!SUMMEWENN}}, mit mehreren Bedingungen mit {{!SUMMEWENNS}}.
- Bei SUMMEWENN steht der Summenbereich am {{Ende|Schluss}}, bei SUMMEWENNS am {{Anfang}}.
- Die drei Teile von WENN heißen Bedingung, {{Dann}} und {{Sonst}}.
- {{!UND}} ist nur wahr, wenn alle Bedingungen stimmen, {{!ODER}}, wenn mindestens eine stimmt.
- Die Meldung `#DIV/0!` heißt, dass durch {{0|null}} oder eine leere Zelle geteilt wurde.
- Eine Formel, die sich selbst mitrechnet, erzeugt einen {{Zirkelbezug}}.
