---
titel: "Excel: Bezüge und Grundfunktionen"
typ: extra
datum: 2026-12-24
kurz: Wann ein $-Zeichen in die Formel gehört, dazu SUMME, MITTELWERT, MEDIAN, KGRÖSSTE, ZÄHLENWENN(S), SUMMEWENN(S), WENN, UND, ODER an einer einzigen Beispieltabelle.
---

> [!ACHTUNG] Nicht aus deinen Folien, bitte mit dem Tutorium abgleichen
> Dieser Zettel beruht auf allgemeinem Excel-Wissen. Vergleiche Begriffe, Beispiele und verlangte Funktionen mit dem ersten Tutorium. Weicht etwas ab, gilt das Tutorium.

## Worum geht's?

Excel rechnet nicht mit Zahlen, sondern mit **Adressen**: „Nimm, was in B2 steht, mal das, was in C2 steht.“ Deshalb kann man eine Formel einmal schreiben und tausendmal kopieren. Die häufigste Fehlerquelle ist dabei die Frage, welche Adresse mitwandern soll und welche nicht. Wenn du das verstanden hast, sind die Funktionen selbst leicht.

## Begriffe

> [!DEFINITION] Zellbezug
> Die Adresse einer Zelle in einer Formel, z. B. `B2`: Spalte **B**, Zeile **2**. Ändert sich der Inhalt der Zelle, rechnet die Formel automatisch neu.

> [!DEFINITION] Bereich
> Ein Rechteck aus Zellen, angegeben durch linke obere und rechte untere Ecke: `B2:C7`. Der Doppelpunkt heißt „bis“.

> [!DEFINITION] Funktion
> Ein fertiger Rechenbefehl mit Namen, z. B. `SUMME`. In den Klammern stehen die **Argumente**, im deutschen Excel getrennt durch **Semikolon**.

> [!DEFINITION] relativer Bezug
> `B2` ohne Dollarzeichen. Beim Kopieren **wandert** er mit: eine Zeile tiefer wird daraus `B3`.

> [!DEFINITION] absoluter Bezug
> `$B$2` mit zwei Dollarzeichen. Er bleibt beim Kopieren **immer** gleich.

> [!DEFINITION] gemischter Bezug
> Nur ein Teil ist fest: `$B2` hält die **Spalte**, `B$2` hält die **Zeile**.

> [!TIPP] Eselsbrücke
> Das `$` ist eine **Stecknadel**. Es hält genau das fest, **vor** dem es steht: `$B2` pinnt die Spalte, `B$2` pinnt die Zeile, `$B$2` pinnt beides. Mit der Taste **F4** wechselst du in der Formel zwischen den Formen.

![Kleine Tabelle: Die Formel in Spalte F wird nach unten kopiert, der Bezug auf Spalte E wandert mit, alle Formeln zeigen weiter auf F1](bild:excel-bezuege "Beim Kopieren nach unten wandert `E2` zu `E3` und `E4`. Der Rabatt ist mit `$F$1` angepinnt, alle drei Formeln greifen auf dieselbe Zelle zu.")

## Die Beispieltabelle

Alle Beispiele auf diesem Zettel benutzen diese Tabelle. Spalte E ist der Umsatz, also `=C2*D2`, nach unten kopiert.

| | A | B | C | D | E |
|---|---|---|---:|---:|---:|
| **1** | **Produkt** | **Region** | **Menge** | **Preis** | **Umsatz** |
| **2** | Stift | Nord | 40 | 2 | 80 |
| **3** | Block | Süd | 25 | 4 | 100 |
| **4** | Ordner | Nord | 10 | 5 | 50 |
| **5** | Stift | Süd | 60 | 2 | 120 |
| **6** | Block | Nord | 15 | 4 | 60 |
| **7** | Mappe | West | 30 | 3 | 90 |

## Formeln & Regeln

> [!FORMEL] Rechnen über einen Bereich
> | Formel | Ergebnis | Was passiert |
> |---|---:|---|
> | `=SUMME(E2:E7)` | 500 | alles addieren |
> | `=MITTELWERT(E2:E7)` | 83,33 | Summe geteilt durch Anzahl |
> | `=MEDIAN(E2:E7)` | 85 | der mittlere Wert der sortierten Liste |
> | `=MAX(E2:E7)` | 120 | größter Wert |
> | `=MIN(E2:E7)` | 50 | kleinster Wert |
> | `=ANZAHL(E2:E7)` | 6 | zählt Zellen mit **Zahlen** |
> | `=ANZAHL2(A2:A7)` | 6 | zählt alle **nicht leeren** Zellen |

> [!FORMEL] Der zweitgrößte, drittkleinste …
> | Formel | Ergebnis |
> |---|---:|
> | `=KGRÖSSTE(E2:E7;2)` | 100 |
> | `=KKLEINSTE(E2:E7;2)` | 60 |
>
> Das zweite Argument ist der Platz: `1` ist der größte (oder kleinste), `2` der nächste.

> [!FORMEL] Zählen und addieren mit Bedingung
> | Formel | Ergebnis | in Worten |
> |---|---:|---|
> | `=ZÄHLENWENN(B2:B7;"Nord")` | 3 | Wie oft steht „Nord“ da? |
> | `=ZÄHLENWENN(E2:E7;">=90")` | 3 | Wie viele Umsätze sind mindestens 90? |
> | `=SUMMEWENN(B2:B7;"Nord";E2:E7)` | 190 | Umsatz der Region Nord |
> | `=ZÄHLENWENNS(B2:B7;"Nord";E2:E7;">=60")` | 2 | Nord **und** mindestens 60 |
> | `=SUMMEWENNS(E2:E7;B2:B7;"Nord";A2:A7;"Stift")` | 80 | Umsatz mit Stiften im Norden |

> [!ACHTUNG] Die Reihenfolge ist vertauscht
> Bei `SUMMEWENN` steht der Bereich, der addiert wird, **am Ende**. Bei `SUMMEWENNS` steht er **am Anfang**. Merkhilfe: Beim **S** wie „sofort“ kommt der Summenbereich zuerst.

> [!FORMEL] Entscheiden mit WENN
> `=WENN(Bedingung;Dann;Sonst)`
>
> - `=WENN(E2>=90;"top";"normal")` → „normal“, denn $80 < 90$
> - `UND(…;…)` ist nur wahr, wenn **alle** Bedingungen stimmen
> - `ODER(…;…)` ist wahr, wenn **mindestens eine** stimmt
> - `NICHT(…)` dreht um
>
> Das ist genau die Aussagenlogik aus Mathe: `UND` ist $\land$, `ODER` ist $\lor$, `NICHT` ist $\neg$.

| Vergleich | Bedeutung |
|---|---|
| `=` | gleich |
| `<>` | ungleich |
| `>` und `<` | größer, kleiner |
| `>=` und `<=` | mindestens, höchstens |

## So gehst du vor

**Welche Dollarzeichen brauche ich?**

1. Formel in der ersten Zelle ohne `$` schreiben.
2. In Gedanken eine Zelle weiter kopieren: Welche Adresse darf sich **nicht** ändern?
3. Wird nur nach **unten** kopiert, reicht ein `$` vor der **Zeile**. Wird nach **rechts** kopiert, braucht die **Spalte** eins.
4. Eine einzelne feste Zelle (Steuersatz, Rabatt, Gesamtsumme) bekommt immer beide: `$F$1`.
5. Nach dem Kopieren die **letzte** Zelle anklicken und die Formel dort kontrollieren.

**Verschachteltes WENN**

1. Grenzen von einer Seite her ordnen, z. B. von oben nach unten.
2. Von außen nach innen schreiben: Das nächste `WENN` steht im **Sonst**-Teil.
3. Am Ende Klammern zählen. Es müssen so viele zugehen, wie aufgegangen sind.

## Beispiele

> [!BEISPIEL] Fester Rabatt
> In `F1` steht der Rabatt `10%`. In `F2` soll der Rabattbetrag stehen: `=E2*$F$1`
>
> | Zelle | Formel nach dem Kopieren | Ergebnis |
> |---|---|---:|
> | F2 | `=E2*$F$1` | 8 |
> | F3 | `=E3*$F$1` | 10 |
> | F4 | `=E4*$F$1` | 5 |
>
> Ohne Dollarzeichen stünde in F3 `=E3*F2`, also Umsatz mal Rabattbetrag statt Umsatz mal Rabatt.

> [!BEISPIEL] Das kleine Einmaleins mit einer Formel
> In `B1:F1` und `A2:A6` stehen die Zahlen $1$ bis $5$. In `B2` kommt `=$A2*B$1`, dann nach rechts und unten kopieren.
>
> `$A2`: Die Spalte A bleibt, die Zeile wandert. `B$1`: Die Zeile 1 bleibt, die Spalte wandert. In `D4` steht dann `=$A4*D$1`, also $3 \cdot 3 = 9$.

> [!BEISPIEL] Anteil am Gesamtumsatz
> `=E2/SUMME($E$2:$E$7)` ergibt $80 : 500 = 16\,\%$. Der Summenbereich muss fest sein, sonst rutscht er beim Kopieren nach unten und die Anteile ergeben nicht mehr $100\,\%$.

> [!BEISPIEL] Zwei Bedingungen
> `=WENN(UND(B2="Nord";E2>=60);"prüfen";"ok")`
>
> | Zeile | Region | Umsatz | Ergebnis |
> |---|---|---:|---|
> | 2 | Nord | 80 | prüfen |
> | 3 | Süd | 100 | ok |
> | 4 | Nord | 50 | ok |
> | 6 | Nord | 60 | prüfen |

> [!BEISPIEL] Drei Stufen
> `=WENN(E2>=100;"hoch";WENN(E2>=70;"mittel";"niedrig"))`
>
> Die Umsätze 80, 100, 50, 120, 60, 90 ergeben: mittel, hoch, niedrig, hoch, niedrig, mittel.

## Mittelwert oder Median?

> [!MERKE] Der Median lässt sich nicht von Ausreißern ärgern
> Fünf Gehälter: 2.000, 2.200, 2.300, 2.500 und 11.000 €. Der Mittelwert ist 4.000 €, obwohl vier von fünf deutlich weniger verdienen. Der Median ist 2.300 €.
>
> Bei einer **ungeraden** Anzahl ist er der mittlere Wert, bei einer **geraden** der Durchschnitt der beiden mittleren. Oben: 50, 60, **80, 90**, 100, 120, also 85.

## Fehlermeldungen verstehen

| Meldung | Ursache | Lösung |
|---|---|---|
| `#DIV/0!` | durch 0 oder eine leere Zelle geteilt | Nenner prüfen, z. B. mit `WENN` |
| `#NAME?` | Funktionsname falsch geschrieben oder Text ohne Anführungszeichen | Schreibweise prüfen |
| `#WERT!` | mit Text gerechnet | steht in der Zelle wirklich eine Zahl? |
| `#BEZUG!` | die Zelle wurde gelöscht | Formel neu setzen |
| `#NV` | Verweis hat nichts gefunden | Suchwert prüfen, z. B. bei SVERWEIS |
| `#####` | Spalte zu schmal | Spalte breiter ziehen, kein echter Fehler |

## Typische Fehler

> [!ACHTUNG]
> - Komma statt Semikolon zwischen den Argumenten. Im deutschen Excel ist das Komma das **Dezimalzeichen**.
> - Text ohne Anführungszeichen: `=ZÄHLENWENN(B2:B7;Nord)` ergibt `#NAME?` oder 0.
> - Bei Bedingungen mit Vergleich die Anführungszeichen vergessen. Richtig ist `">=90"`.
> - Den Summenbereich mit der Überschrift anfangen lassen oder die Ergebniszelle einschließen (Zirkelbezug).
> - `ANZAHL` für Text benutzen. Sie zählt nur Zahlen, für Text braucht man `ANZAHL2`.

## Selbsttest

> [!AUFGABE] Aufgabe 1
> In `C5` steht `=A5+$B$1`. Die Formel wird nach `D7` kopiert. Wie lautet sie dort?

> [!ANSATZ]
> Eine Spalte nach rechts, zwei Zeilen nach unten. Was angepinnt ist, bleibt.

> [!LOESUNG]
> `=B7+$B$1`

> [!AUFGABE] Aufgabe 2
> Schreib mit der Beispieltabelle eine Formel für a) den Umsatz aller Produkte außer Stiften b) die Anzahl der Verkäufe mit mehr als 20 Stück im Süden c) den drittgrößten Umsatz.

> [!ANSATZ]
> a) `<>` heißt ungleich. b) Zwei Bedingungen, also die Funktion mit S.

> [!LOESUNG]
> - a) `=SUMMEWENN(A2:A7;"<>Stift";E2:E7)` → $500 - 200 = 300$
> - b) `=ZÄHLENWENNS(B2:B7;"Süd";C2:C7;">20")` → 2
> - c) `=KGRÖSSTE(E2:E7;3)` → 90

> [!AUFGABE] Aufgabe 3
> Eine Klausur hat 60 Punkte. Schreib eine Formel, die bei mindestens 30 Punkten in `B2` „bestanden“ ausgibt, sonst „nicht bestanden“. Erweitere sie: Ist `B2` leer, soll „fehlt“ dastehen.

> [!ANSATZ]
> Prüfe die leere Zelle zuerst: `B2=""`.

> [!LOESUNG]
> `=WENN(B2>=30;"bestanden";"nicht bestanden")`
>
> `=WENN(B2="";"fehlt";WENN(B2>=30;"bestanden";"nicht bestanden"))`

> [!AUFGABE] Aufgabe 4
> Berechne von Hand Mittelwert und Median von 4, 9, 5, 30, 7.

> [!ANSATZ]
> Für den Median zuerst sortieren.

> [!LOESUNG]
> Mittelwert: $55 : 5 = 11$. Sortiert: 4, 5, **7**, 9, 30, Median 7.

## Checkliste – das kann ich

- [ ] Ich sage voraus, wie eine Formel nach dem Kopieren aussieht.
- [ ] Ich setze relative, absolute und gemischte Bezüge richtig.
- [ ] Ich kenne SUMME, MITTELWERT, MEDIAN, KGRÖSSTE und KKLEINSTE.
- [ ] Ich zähle und addiere mit einer und mit mehreren Bedingungen.
- [ ] Ich weiß, wo der Summenbereich bei SUMMEWENN und SUMMEWENNS steht.
- [ ] Ich schreibe verschachtelte WENN-Formeln mit UND und ODER.
- [ ] Ich verstehe die häufigsten Fehlermeldungen.

## Test

> [!FRAGE]
> In `D2` steht `=B2*$C$1`. Du kopierst die Formel nach `D5`. Was steht dort?
> - [ ] `=B2*$C$1`
> - [x] `=B5*$C$1`
> - [ ] `=B5*$C$4`
> - [ ] `=E2*$C$1`
>
> Drei Zeilen tiefer wird aus `B2` die Zelle `B5`. `$C$1` ist angepinnt. `=B5*$C$4` hätte man ohne Dollarzeichen vor der Zeile.

> [!FRAGE]
> Welcher Bezug hält nur die Spalte fest?
> - [x] `$A1`
> - [ ] `A$1`
> - [ ] `$A$1`
> - [ ] `A1`
>
> Das `$` pinnt, was direkt dahinter steht, hier den Buchstaben. `A$1` hält die Zeile fest.

> [!FRAGE]
> Welche Formel addiert die Werte in C2:C20, bei denen in B2:B20 „Berlin“ steht?
> - [ ] `=SUMMEWENN(C2:C20;"Berlin";B2:B20)`
> - [x] `=SUMMEWENN(B2:B20;"Berlin";C2:C20)`
> - [ ] `=ZÄHLENWENN(B2:B20;"Berlin")`
> - [ ] `=SUMME(B2:B20;"Berlin")`
>
> Bei `SUMMEWENN` kommt zuerst der Bereich mit der Bedingung, am Ende der Summenbereich. In der ersten Antwort sind die beiden vertauscht.

> [!FRAGE]
> Was ist der Median von 3, 8, 1, 10, 6, 4?
> - [ ] 4
> - [x] 5
> - [ ] 5,33
> - [ ] 6
>
> Sortiert: 1, 3, 4, 6, 8, 10. Bei gerader Anzahl nimmt man den Durchschnitt der beiden mittleren, also $(4 + 6) : 2 = 5$. 5,33 ist der Mittelwert.

> [!FRAGE]
> Was ergibt `=KKLEINSTE(A1:A5;2)` für die Werte 7, 3, 9, 3, 5?
> - [x] 3
> - [ ] 5
> - [ ] 7
> - [ ] 2
>
> Sortiert: 3, 3, 5, 7, 9. Der zweite Platz ist ebenfalls 3, doppelte Werte zählen einzeln. Wer sie überspringt, landet bei 5.

> [!FRAGE]
> Wann ist `=UND(A1>10;B1="ja")` wahr?
> - [ ] Wenn mindestens eine Bedingung stimmt
> - [x] Wenn A1 größer als 10 ist und in B1 „ja“ steht
> - [ ] Wenn A1 mindestens 10 ist
> - [ ] Wenn beide Bedingungen falsch sind
>
> `UND` verlangt alles gleichzeitig. „Mindestens eine“ wäre `ODER`.

> [!FRAGE]
> Was unterscheidet SUMMEWENNS von SUMMEWENN?
> - [ ] SUMMEWENNS zählt, statt zu addieren.
> - [ ] SUMMEWENNS funktioniert nur mit Text.
> - [x] SUMMEWENNS kann mehrere Bedingungen prüfen und beginnt mit dem Summenbereich.
> - [ ] Es gibt keinen Unterschied, nur eine andere Schreibweise.
>
> Gezählt wird mit ZÄHLENWENN(S). Die andere Stellung des Summenbereichs ist die häufigste Falle.

> [!FRAGE]
> Eine Formel zeigt `#DIV/0!`. Was ist passiert?
> - [ ] Die Spalte ist zu schmal.
> - [ ] Der Funktionsname ist falsch geschrieben.
> - [x] Es wurde durch 0 oder eine leere Zelle geteilt.
> - [ ] Der gesuchte Wert wurde nicht gefunden.
>
> DIV steht für Division. Bei zu schmaler Spalte erscheint `#####`, bei falschem Namen `#NAME?`, bei erfolgloser Suche `#NV`.

> [!FRAGE]
> `=WENN(A1>=50;"B";WENN(A1>=80;"A";"C"))` soll ab 80 Punkten „A“ liefern. Was passiert bei 90?
> - [ ] Es erscheint „A“.
> - [x] Es erscheint „B“, weil schon die erste Bedingung stimmt.
> - [ ] Es erscheint „C“.
> - [ ] Excel meldet einen Fehler.
>
> `WENN` hört beim ersten Treffer auf, und $90 \ge 50$ stimmt. Die strengste Grenze muss zuerst geprüft werden.
