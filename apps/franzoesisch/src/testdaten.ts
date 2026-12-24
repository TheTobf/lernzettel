/** Nur für Tests: die echten Kursdaten von der Platte. */
import { readFileSync } from 'node:fs'
import { baueDaten } from './data'

const lies = (n: string) => JSON.parse(readFileSync(new URL(`../public/data/${n}.json`, import.meta.url), 'utf8'))
export const kursdaten = () => baueDaten(lies('woerter'), lies('saetze'), lies('verben'))
