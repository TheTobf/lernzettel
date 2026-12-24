import { Fenster } from './Bausteine'

const ZEICHEN: [React.ReactNode, string][] = [
  ['ã õ ẽ', 'durch die Nase, ohne hörbares n am Ende: grand [grã], bon [bõ], pain [pẽ]'],
  ['é', 'geschlossenes e wie in „See“, aber kurz: café [kafé]'],
  ['ä', 'offenes e wie in „Bär“: mère [mär]'],
  ['ö', 'auch für das schwache e in je, le, petit: [pöti]'],
  ['s', 'weich und summend wie in „Sonne“, auch am Wortende: chose [schos]'],
  ['ß', 'scharfes s wie in „Straße“: merci [märßi]'],
  [<span key="w" className="weich">sch</span>, 'unterstrichen: weich und summend wie in „Garage“: jour'],
  ['sch', 'scharf wie in „Schule“: chat [scha]'],
  ['w', 'wie in „Wein“: vin [wẽ]'],
  ['ua, ui, üi', 'schnell zusammen gesprochen: moi [mua], oui [ui], huit [üit]'],
  ['nj', 'wie in „Champagner“: montagne [mõtanj]'],
]

/** Erklärung der Lautschrift. */
export default function LautHilfe({ onClose }: { onClose: () => void }) {
  return (
    <Fenster titel="Lautschrift lesen" onClose={onClose}>
      <p className="pb-2">Lies die Klammern einfach wie Deutsch. Ein paar Zeichen haben eine feste Bedeutung:</p>
      <dl className="zeilen">
        {ZEICHEN.map(([z, t], i) => <div key={i} className="flex gap-3 py-2"><dt className="w-20 shrink-0 text-lg font-bold text-akzent">{z}</dt><dd>{t}</dd></div>)}
      </dl>
      <p className="pt-3 text-sm text-leise">Die Betonung liegt im Französischen immer auf der letzten hörbaren Silbe. Im Zweifel gilt, was die Stimme sagt.</p>
    </Fenster>
  )
}
