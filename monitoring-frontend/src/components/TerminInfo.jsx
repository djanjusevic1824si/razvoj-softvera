import { formatDatumVreme, formatTrajanje, formatVreme, parseDatum } from '../utils/vreme'

export default function TerminInfo({ ispit, termin, sada }) {
  const od = termin && parseDatum(termin.pocetakIzrade)
  const doV = termin && parseDatum(termin.krajIzrade)

  let stanje = 'Nema termina'
  let klasa = 'termin--nema'
  let tajmer = null
  let procenat = 0

  if (od && doV) {
    if (sada < od.getTime()) {
      stanje = 'Počinje za'
      klasa = 'termin--uskoro'
      tajmer = od.getTime() - sada
    } else if (sada <= doV.getTime()) {
      stanje = 'Preostalo vreme'
      klasa = 'termin--utoku'
      tajmer = doV.getTime() - sada
      procenat = ((sada - od.getTime()) / (doV.getTime() - od.getTime())) * 100
      if (tajmer < 10 * 60 * 1000) klasa += ' termin--kraj'
    } else {
      stanje = 'Termin je završen'
      klasa = 'termin--zavrsen'
      procenat = 100
    }
  }

  return (
    <section className={`panel termin ${klasa}`}>
      <div className="termin__info">
        <h2>{ispit.naziv}</h2>
        <p className="muted">
          {ispit.rok}
          {od && doV && (
            <>
              {' · '}
              {formatDatumVreme(od)} – {formatVreme(doV).slice(0, 5)}
            </>
          )}
        </p>
      </div>
      <div className="termin__tajmer">
        <span className="termin__label">{stanje}</span>
        {tajmer != null && <span className="termin__vreme">{formatTrajanje(tajmer)}</span>}
      </div>
      {od && doV && (
        <div className="progress" aria-hidden="true">
          <div className="progress__bar" style={{ width: `${Math.min(100, Math.max(0, procenat))}%` }} />
        </div>
      )}
    </section>
  )
}
