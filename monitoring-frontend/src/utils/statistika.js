import { parseDatum } from './vreme'

export const STATUSI = {
  PREUZET: { label: 'U izradi', className: 'badge badge--izrada' },
  PREDAT: { label: 'Predat rad', className: 'badge badge--predat' },
  NIJE: { label: 'Nije preuzeo', className: 'badge badge--nije' },
}

export const statusKljuc = (red) => red.status ?? 'NIJE'

export function trajanjeIzrade(red, sada = Date.now()) {
  const od = parseDatum(red.vremePreuzimanja)
  if (!od) return null
  const doV = red.status === 'PREDAT' ? parseDatum(red.vremeKonacnePredaje) : new Date(sada)
  if (!doV) return null
  return doV.getTime() - od.getTime()
}

export function izracunajStatistiku(redovi, sada = Date.now()) {
  const ukupno = redovi.length
  const predati = redovi.filter((r) => r.status === 'PREDAT')
  const uIzradi = redovi.filter((r) => r.status === 'PREUZET')
  const preuzeto = predati.length + uIzradi.length

  const trajanja = predati
    .map((r) => trajanjeIzrade(r, sada))
    .filter((t) => t != null && t >= 0)
  const prosek = trajanja.length
    ? trajanja.reduce((a, b) => a + b, 0) / trajanja.length
    : null

  const trenutna = uIzradi
    .map((r) => trajanjeIzrade(r, sada))
    .filter((t) => t != null && t >= 0)
  const prosekUIzradi = trenutna.length
    ? trenutna.reduce((a, b) => a + b, 0) / trenutna.length
    : null

  return {
    ukupno,
    preuzeto,
    predato: predati.length,
    uIzradi: uIzradi.length,
    nijePreuzelo: ukupno - preuzeto,
    prosekIzrade: prosek,
    prosekUIzradi,
  }
}
