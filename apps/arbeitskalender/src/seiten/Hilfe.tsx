import { geraet, inFremderApp, iphoneOhneSafari, istInstalliert, useInstallAngebot } from '../ui/geraet.ts'
import { Symbol } from '../ui/Symbol.tsx'
import { Unterseite } from '../ui/Unterseite.tsx'
import { melde, useZustand } from '../daten/speicher.ts'

export function Installieren() {
  const angebot = useInstallAngebot()
  const z = useZustand()
  const g = geraet()
  if (istInstalliert()) return <section className="bogen"><h2>Schon erledigt</h2><p>Die App liegt auf deinem Startbildschirm und funktioniert auch ohne Internet.</p></section>
  return (
    <section className="bogen prosa">
      {inFremderApp() ? <p className="kasten"><b>Du bist gerade in einer anderen App.</b> Öffne die Seite zuerst richtig: über das Menü oben und „Im Browser öffnen“.</p> : null}
      {g === 'iphone' ? (
        <>
          {iphoneOhneSafari() ? <p className="kasten">Am besten klappt es in Safari. Öffne diese Adresse dort.</p> : null}
          <ol>
            <li>Tippe in Safari auf <b>Teilen</b>, das Quadrat mit dem Pfeil nach oben. Siehst du es nicht, tippe zuerst auf die drei Punkte neben der Adresse.</li>
            <li>Scroll nach unten und wähle <b>Zum Home-Bildschirm</b>.</li>
            <li>Steht dort „Als Web-App öffnen“, lass es an. Dann auf <b>Hinzufügen</b>.</li>
            <li>Öffne den Kalender ab jetzt über das neue Symbol.</li>
          </ol>
          <p className="hinweis">{z.tage.size > 0 ? 'Achtung: Die App auf dem Home-Bildschirm hat einen eigenen Speicher und beginnt leer. Speichere vorher unter „Mehr“ eine Sicherung und lade sie danach in der neuen App.' : 'Die App auf dem Home-Bildschirm hat einen eigenen Speicher. Trag deine Schichten deshalb erst dort ein.'}</p>
        </>
      ) : angebot ? (
        <>
          <p>Mit einem Tipp liegt der Kalender als App auf deinem {g === 'rechner' ? 'Rechner' : 'Startbildschirm'}. Deine Einträge bleiben dabei erhalten.</p>
          <button className="knopf" onClick={() => void angebot.prompt().then(() => angebot.userChoice).then((x) => { if (x.outcome === 'accepted') melde('Liegt gleich auf deinem Startbildschirm') })}><Symbol name="handy" />Installieren</button>
        </>
      ) : g === 'samsung' ? (
        <ol>
          <li>Tippe unten auf das Menü mit den <b>drei Strichen</b>.</li>
          <li>Wähle <b>Seite hinzufügen zu</b> und dann <b>Startbildschirm</b>.</li>
          <li>Bestätige mit <b>Hinzufügen</b>.</li>
        </ol>
      ) : g === 'rechner' ? (
        <p>In Chrome und Edge erscheint rechts in der Adresszeile ein kleines Symbol zum Installieren. In Safari am Mac: „Ablage“ und „Zum Dock hinzufügen“. Du kannst die Seite aber auch einfach als Lesezeichen speichern.</p>
      ) : (
        <ol>
          <li>Tippe oben rechts auf die <b>drei Punkte</b>.</li>
          <li>Wähle <b>Zum Startbildschirm hinzufügen</b> oder <b>App installieren</b>.</li>
          <li>Bestätige mit <b>Installieren</b> oder <b>Hinzufügen</b>.</li>
        </ol>
      )}
      <p className="hinweis">Danach startet der Kalender wie eine App und geht auch ohne Internet.</p>
    </section>
  )
}

export const InstallierenSeite = () => <Unterseite titel="Auf den Startbildschirm"><Installieren /></Unterseite>

export function Rechnen() {
  return (
    <Unterseite titel="So wird gerechnet">
      <section className="bogen prosa">
        <h2>Stunden</h2>
        <p>Es zählt die Zeit von Beginn bis Ende ohne Pause. Eine Schicht über Mitternacht zählt ganz zu dem Tag, an dem sie beginnt. In den Nächten der Zeitumstellung sind Nachtschichten eine Stunde kürzer oder länger, das ist eingerechnet.</p>
        <p>Hast du gestempelt, zählt die gestempelte Zeit. Sonst gilt eine Schicht als so gearbeitet, wie sie geplant war.</p>
        <h2>Soll und Überstunden</h2>
        <p>Die Vertragsstunden verteilen sich gleichmäßig auf die Wochentage, die du beim Job angegeben hast. Feiertage an diesen Tagen senken das Soll. Urlaub und Krankheit zählen mit den Stunden, die geplant waren, sonst mit den üblichen Stunden des Tages. Das Konto zeigt den Stand von gestern Abend.</p>
        <h2>Verdienst</h2>
        <p>Der Betrag ist eine Schätzung brutto: Stunden mal Lohn, dazu die Zuschläge, die du einstellst. Weil die App nicht weiß, wann genau deine Pause war, zieht sie sie bei Nacht-, Sonntags- und Feiertagsstunden anteilig ab. Verbindlich ist nur deine Abrechnung.</p>
        <h2>Urlaub</h2>
        <p>Ein Urlaubstag zählt an deinen üblichen Wochentagen oder wenn dort eine Schicht geplant war. Feiertage und freie Wochenenden kosten keinen Tag. Bei jedem Tag kannst du es von Hand ändern.</p>
        <h2>Feiertage</h2>
        <p>Gesetzliche Feiertage deines Bundeslands, Stand Dezember 2026. Heiligabend und Silvester sind keine gesetzlichen Feiertage.</p>
      </section>
    </Unterseite>
  )
}

export function Datenschutz() {
  return (
    <Unterseite titel="Deine Daten">
      <section className="bogen prosa">
        <h2>Alles bleibt bei dir</h2>
        <p>Was du einträgst, wird nur auf diesem Gerät gespeichert. Die App schickt nichts davon weg. Es gibt kein Konto, keine Werbung und keine Statistik.</p>
        <p>Nur wenn du selbst etwas teilst, verlässt es dein Gerät: als Link, Bild, PDF oder Datei. Beim Link steckt der Plan hinter dem #-Zeichen. Diesen Teil überträgt der Browser nicht an die Webseite.</p>
        <p>Beim ersten Öffnen lädt dein Browser die App von GitHub Pages. Dabei sieht der Anbieter wie bei jeder Webseite deine IP-Adresse, aber nicht deine Einträge.</p>
        <h2>Was das für dich heißt</h2>
        <p>Niemand kann deine Daten wiederherstellen, auch wir nicht. Löschst du die Browserdaten oder verlierst das Gerät, hilft nur eine <a href="#/mehr/sicherung">Sicherung</a>.</p>
      </section>
    </Unterseite>
  )
}
