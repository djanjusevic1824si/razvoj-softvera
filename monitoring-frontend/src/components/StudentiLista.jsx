import { STATUSI, statusKljuc, trajanjeIzrade } from '../utils/statistika'
import { formatTrajanje, formatVreme } from '../utils/vreme'

const indeks = (r) => `${r.studijskiProgram} ${r.brojIndeksa}/${r.godinaUpisa}`

function StatusBadge({ red }) {
  const s = STATUSI[statusKljuc(red)]
  return <span className={s.className}>{s.label}</span>
}

export default function StudentiLista({ redovi, ukupno, sada, ucitava }) {
  if (ucitava) return <div className="panel empty">Učitavanje podataka…</div>
  if (!redovi.length) {
    return (
      <div className="panel empty">
        {ukupno ? 'Nijedan student ne odgovara pretrazi.' : 'Nema prijavljenih studenata za izabrane filtere.'}
      </div>
    )
  }

  return (
    <section className="panel lista">
      <div className="lista__header">
        <h3>Studenti</h3>
        <span className="muted">
          {redovi.length}
          {redovi.length !== ukupno ? ` od ${ukupno}` : ''}
        </span>
      </div>

      {/* Desktop: tabela */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Indeks</th>
              <th>Grupa</th>
              <th>Učionica</th>
              <th>Status</th>
              <th>Preuzeo</th>
              <th>Predao</th>
              <th>Vreme izrade</th>
              <th className="num">Predaja</th>
            </tr>
          </thead>
          <tbody>
            {redovi.map((r) => (
              <tr key={r.studentIndeksId} className={`row--${statusKljuc(r).toLowerCase()}`}>
                <td className="strong">
                  {r.ime} {r.prezime}
                </td>
                <td>{indeks(r)}</td>
                <td>{r.grupa ?? '—'}</td>
                <td>{r.ucionica ?? '—'}</td>
                <td>
                  <StatusBadge red={r} />
                </td>
                <td>{formatVreme(r.vremePreuzimanja)}</td>
                <td>{formatVreme(r.vremeKonacnePredaje)}</td>
                <td>{formatTrajanje(trajanjeIzrade(r, sada))}</td>
                <td className="num">{r.brojPredaja ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {}
      <ul className="cards">
        {redovi.map((r) => (
          <li key={r.studentIndeksId} className={`card card--${statusKljuc(r).toLowerCase()}`}>
            <div className="card__top">
              <div>
                <div className="strong">
                  {r.ime} {r.prezime}
                </div>
                <div className="muted small">
                  {indeks(r)}
                  {r.grupa ? ` · Grupa ${r.grupa}` : ''}
                  {r.ucionica ? ` · ${r.ucionica}` : ''}
                </div>
              </div>
              <StatusBadge red={r} />
            </div>
            {r.vremePreuzimanja && (
              <div className="card__meta">
                <span>Preuzeo {formatVreme(r.vremePreuzimanja).slice(0, 5)}</span>
                {r.vremeKonacnePredaje && <span>Predao {formatVreme(r.vremeKonacnePredaje).slice(0, 5)}</span>}
                <span>⏱ {formatTrajanje(trajanjeIzrade(r, sada))}</span>
                <span>{r.brojPredaja ?? 0} pred.</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
