import { Component, type ReactNode } from 'react'

/** Fängt Abstürze einer Seite ab: Meldung statt leerem Bildschirm, das Menü bleibt bedienbar. */
export default class Fehlergrenze extends Component<{ children: ReactNode; seite: string }, { fehler?: Error }> {
  state: { fehler?: Error } = {}
  static getDerivedStateFromError(fehler: Error) { return { fehler } }
  componentDidUpdate(vorher: { seite: string }) {
    if (vorher.seite !== this.props.seite && this.state.fehler) this.setState({ fehler: undefined })
  }
  render() {
    const f = this.state.fehler
    if (!f) return this.props.children
    return (
      <div className="blatt space-y-3 p-5">
        <div className="text-xl font-bold">Hier ist etwas schiefgelaufen</div>
        <p className="text-leise">Dein Fortschritt ist gespeichert. Lade die Seite neu. Bleibt es dabei, hilft diese Meldung beim Suchen:</p>
        <pre className="rounded-lg bg-blatt-2 p-2 text-xs whitespace-pre-wrap">{f.message}</pre>
        <button onClick={() => location.reload()} className="knopf-haupt w-full">Neu laden</button>
      </div>
    )
  }
}
