/**
 * Lautschrift für Deutschsprachige aus IPA. Die Regeln sind bewusst fest und stehen auch in der App (Hilfe „Lautschrift lesen“):
 *
 *   ã õ ẽ   durch die Nase, ohne hörbares n am Ende (in, un klingen heute gleich → ẽ)
 *   ä  é    offenes e wie in „Bär“ · geschlossenes e wie in „See“, nur kurz
 *   ö  ü    wie im Deutschen; das schwache e (je, le, petit) schreiben wir auch ö
 *   s  ß    weich und summend wie in „Sonne“ · scharf wie in „Straße“
 *   ʒ       weiches, summendes „sch“ wie in „Garage“ – die App zeigt es als unterstrichenes sch
 *   sch     scharfes sch wie in „Schule“
 *   w       wie in „Wein“; das kurze u in oi, ou + Vokal schreiben wir u (moi → mua)
 *   nj  j   wie in „Champagner“ · wie in „ja“
 */
export const WEICH = 'ʒ'

const EINZELN: Record<string, string> = {
  p: 'p', b: 'b', t: 't', d: 'd', k: 'k', g: 'g', ɡ: 'g', f: 'f', v: 'w', s: 'ß', z: 's', ʃ: 'sch', ʒ: WEICH,
  m: 'm', n: 'n', ɲ: 'nj', ŋ: 'ng', l: 'l', ʁ: 'r', r: 'r', j: 'j', w: 'u', ɥ: 'ü', h: 'h', x: 'ch',
  i: 'i', y: 'ü', u: 'u', e: 'é', ø: 'ö', o: 'o', ə: 'ö', ɛ: 'ä', œ: 'ö', ɔ: 'o', a: 'a', ɑ: 'a',
}

export function ipaZuLaut(ipa: string): string {
  const s = ipa.normalize('NFD').replace(/[/[\]ˈˌː.‿()]/g, '').replace(/ʁ̥|ʁ̃/g, 'ʁ')
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    const nasal = s[i + 1] === '\u0303'
    if (nasal) {
      i++
      if (c === 'ɑ' || c === 'a') out += 'ã'
      else if (c === 'ɔ' || c === 'o') out += 'õ'
      else if (c === 'ɛ' || c === 'œ' || c === 'e') out += 'ẽ'
      else throw new Error(`unbekannter Nasal in ${ipa}`)
      continue
    }
    if (c === ' ' || c === '-') { out += c; continue }
    const x = EINZELN[c]
    if (x === undefined) throw new Error(`unbekanntes IPA-Zeichen „${c}“ (U+${c.charCodeAt(0).toString(16)}) in ${ipa}`)
    out += x
  }
  // ks/gz lesen Deutsche leichter als x (taxi → taxi); „kß“ am Wortanfang gibt es nicht
  return out.normalize('NFC').replace(/kß/g, 'x')
}
