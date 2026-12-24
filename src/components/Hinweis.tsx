import { useEffect, useState } from 'react'
import { meldeAnzeige } from '../hinweis'

export default function Hinweis() {
  const [text, setText] = useState<string | null>(null)
  useEffect(() => {
    meldeAnzeige(setText)
    return () => meldeAnzeige(null)
  }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:left-52" role="status">
      {text && <div className="einblenden rounded-lg bg-tinte px-5 py-3 font-semibold text-grund">{text}</div>}
    </div>
  )
}
