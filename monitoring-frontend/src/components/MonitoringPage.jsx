import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  getGrupeZaTermin,
  getIspiti,
  getIspitniRokovi,
  getMonitoring,
  getPredmeti,
  getSviTermini,
  getTerminiZaIspit,
} from '../api/endpoints'
import { usePolling, useSada } from '../hooks'
import { izracunajStatistiku } from '../utils/statistika'
import { parseDatum } from '../utils/vreme'
import Statistika from './Statistika'
import StudentiLista from './StudentiLista'
import TerminInfo from './TerminInfo'

const REFRESH_MS = Number(import.meta.env.VITE_REFRESH_MS) || 5000
const IZBOR_KEY = 'monitoring.izbor'

function terminUToku(t, sada) {
  const od = parseDatum(t.pocetakIzrade)
  const doV = parseDatum(t.krajIzrade)
  return od && doV && od.getTime() <= sada && sada <= doV.getTime()
}

export default function MonitoringPage({ auth, onLogout }) {
  const sada = useSada()

  const [ispiti, setIspiti] = useState([])
  const [greskaSifarnika, setGreskaSifarnika] = useState('')
  const [ispitId, setIspitId] = useState(() => localStorage.getItem(IZBOR_KEY) || '')

  const [termini, setTermini] = useState([])
  const [grupe, setGrupe] = useState([])
  const [grupaId, setGrupaId] = useState('')
  const [status, setStatus] = useState('')
  const [pretraga, setPretraga] = useState('')

  const [redovi, setRedovi] = useState([])
  const [ucitava, setUcitava] = useState(false)
  const [greska, setGreska] = useState('')
  const [poslednjeOsvezavanje, setPoslednjeOsvezavanje] = useState(null)
  const [autoOsvezavanje, setAutoOsvezavanje] = useState(true)

  useEffect(() => {
    let aktivno = true
    Promise.all([getIspiti(), getPredmeti(), getIspitniRokovi(), getSviTermini()])
      .then(([isp, pred, rok, ter]) => {
        if (!aktivno) return
        const predmetPo = new Map(pred.map((p) => [p.id, p]))
        const rokPo = new Map(rok.map((r) => [r.id, r]))
        const t0 = Date.now()
        const aktivniIds = new Set(
          ter.filter((t) => terminUToku(t, t0)).map((t) => t.ispit?.id),
        )
        const lista = isp
          .map((i) => {
            const p = predmetPo.get(i.predmetId)
            const r = rokPo.get(i.ispitniRokId)
            return {
              id: i.id,
              naziv: p ? `${p.naziv}${p.sifra ? ` (${p.sifra})` : ''}` : `Predmet #${i.predmetId}`,
              rok: r ? `${r.naziv} ${r.skolskaGodina ?? ''}`.trim() : `Rok #${i.ispitniRokId}`,
              uToku: aktivniIds.has(i.id),
            }
          })
          .sort((a, b) => Number(b.uToku) - Number(a.uToku) || a.naziv.localeCompare(b.naziv, 'sr'))
        setIspiti(lista)
        setIspitId((trenutni) => {
          if (trenutni && lista.some((i) => String(i.id) === String(trenutni))) return trenutni
          return lista[0] ? String(lista[0].id) : ''
        })
      })
      .catch((e) => aktivno && setGreskaSifarnika(e.message))
    return () => {
      aktivno = false
    }
  }, [])

  useEffect(() => {
    if (!ispitId) return undefined
    localStorage.setItem(IZBOR_KEY, ispitId)
    const kontroler = new AbortController()
    getTerminiZaIspit(ispitId, kontroler.signal)
      .then(async (ter) => {
        const sveGrupe = (
          await Promise.all(ter.map((t) => getGrupeZaTermin(t.id, kontroler.signal)))
        ).flat()
        setTermini(ter)
        setGrupe(sveGrupe)
      })
      .catch((e) => {
        if (e.name !== 'AbortError') {
          setTermini([])
          setGrupe([])
        }
      })
    return () => kontroler.abort()
  }, [ispitId])

  const promeniIspit = (id) => {
    setIspitId(id)
    setGrupaId('')
    setRedovi([])
    setPoslednjeOsvezavanje(null)
  }

  const ucitajMonitoring = useCallback(
    async (signal) => {
      if (!ispitId) return
      setUcitava(true)
      try {
        const data = await getMonitoring({ ispitId, grupaId, status }, signal)
        setRedovi(data ?? [])
        setGreska('')
        setPoslednjeOsvezavanje(Date.now())
      } catch (e) {
        if (e.name !== 'AbortError') setGreska(e.message)
      } finally {
        setUcitava(false)
      }
    },
    [ispitId, grupaId, status],
  )

  usePolling(ucitajMonitoring, REFRESH_MS, [ucitajMonitoring], autoOsvezavanje && !!ispitId)

  const aktivanTermin = useMemo(() => {
    if (!termini.length) return null
    if (grupaId) {
      const g = grupe.find((x) => String(x.id) === String(grupaId))
      const t = g && termini.find((x) => x.id === g.terminId)
      if (t) return t
    }
    return (
      termini.find((t) => terminUToku(t, sada)) ??
      [...termini].sort(
        (a, b) =>
          Math.abs(parseDatum(a.pocetakIzrade) - sada) - Math.abs(parseDatum(b.pocetakIzrade) - sada),
      )[0]
    )
  }, [termini, grupe, grupaId, sada])

  const statistika = useMemo(() => izracunajStatistiku(redovi, sada), [redovi, sada])

  const prikazaniRedovi = useMemo(() => {
    const q = pretraga.trim().toLowerCase()
    if (!q) return redovi
    return redovi.filter((r) =>
      [r.ime, r.prezime, `${r.studijskiProgram} ${r.brojIndeksa}/${r.godinaUpisa}`, r.ucionica, r.grupa]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    )
  }, [redovi, pretraga])

  const terminPoId = useMemo(() => new Map(termini.map((t) => [t.id, t])), [termini])
  const izabraniIspit = ispiti.find((i) => String(i.id) === String(ispitId))
  const sekundiOdOsvezavanja = poslednjeOsvezavanje
    ? Math.max(0, Math.round((sada - poslednjeOsvezavanje) / 1000))
    : null

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__brand">
          <span className="topbar__logo">RAF</span>
          <span>Monitoring ispita</span>
        </div>
        <div className="topbar__user">
          <span className="muted hide-sm">{auth.email}</span>
          <button className="btn btn--ghost" onClick={onLogout}>
            Odjava
          </button>
        </div>
      </header>

      <main className="container">
        {greskaSifarnika && <div className="alert alert--error">{greskaSifarnika}</div>}

        <section className="panel filters">
          <label className="filters__ispit">
            Ispit
            <select value={ispitId} onChange={(e) => promeniIspit(e.target.value)}>
              {!ispiti.length && <option value="">Nema ispita</option>}
              {ispiti.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.uToku ? '● ' : ''}
                  {i.naziv} — {i.rok}
                </option>
              ))}
            </select>
          </label>
          <label>
            Grupa
            <select value={grupaId} onChange={(e) => setGrupaId(e.target.value)}>
              <option value="">Sve grupe</option>
              {grupe.map((g) => {
                const t = terminPoId.get(g.terminId)
                const od = t && parseDatum(t.pocetakIzrade)
                return (
                  <option key={g.id} value={g.id}>
                    Grupa {g.naziv}
                    {od && termini.length > 1
                      ? ` (${od.toLocaleString('sr-RS', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })})`
                      : ''}
                  </option>
                )
              })}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Svi statusi</option>
              <option value="PREUZET">U izradi</option>
              <option value="PREDAT">Predat rad</option>
            </select>
          </label>
          <label className="filters__search">
            Pretraga
            <input
              type="search"
              value={pretraga}
              onChange={(e) => setPretraga(e.target.value)}
              placeholder="Ime, indeks, učionica…"
            />
          </label>
        </section>

        <div className="refresh-bar">
          <span className={`live-dot ${autoOsvezavanje && !greska ? 'live-dot--on' : ''}`} />
          <span className="muted">
            {greska
              ? 'Greška pri osvežavanju'
              : sekundiOdOsvezavanja == null
                ? 'Učitavanje…'
                : `Osveženo pre ${sekundiOdOsvezavanja} s`}
            {autoOsvezavanje ? ` · automatski na ${REFRESH_MS / 1000} s` : ' · pauzirano'}
          </span>
          <div className="refresh-bar__actions">
            <button className="btn btn--ghost" onClick={() => setAutoOsvezavanje((v) => !v)}>
              {autoOsvezavanje ? 'Pauziraj' : 'Nastavi'}
            </button>
            <button className="btn btn--ghost" onClick={() => ucitajMonitoring()} disabled={ucitava || !ispitId}>
              Osveži
            </button>
          </div>
        </div>

        {greska && <div className="alert alert--error">{greska}</div>}

        {izabraniIspit && (
          <TerminInfo ispit={izabraniIspit} termin={aktivanTermin} sada={sada} />
        )}

        <Statistika s={statistika} />

        <StudentiLista redovi={prikazaniRedovi} ukupno={redovi.length} sada={sada} ucitava={ucitava && !poslednjeOsvezavanje} />
      </main>
    </div>
  )
}
