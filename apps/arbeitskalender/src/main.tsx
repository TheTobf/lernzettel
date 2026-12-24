import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { lade } from './daten/speicher.ts'
import { meldeDienstAn } from './ui/fassung.ts'
import './stil/app.css'

const wurzel = document.getElementById('wurzel')
if (wurzel) {
  createRoot(wurzel).render(<StrictMode><App /></StrictMode>)
  void lade()
  meldeDienstAn()
}
