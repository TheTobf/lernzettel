import { ICONS, type IconName } from '../icons'

interface Props {
  name: IconName
  className?: string
  /** Bedeutung für Vorlese-Programme; ohne Angabe ist das Symbol reine Zierde */
  label?: string
}

/** Schlichtes Symbol in Schriftfarbe und Schriftgröße (Größe über Tailwind, z. B. „text-2xl“ oder „size-6“) */
export default function Icon({ name, className = '', label }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`icon ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  )
}
