import { formatTrajanje } from '../utils/vreme'

function Kartica({ naslov, vrednost, opis, varijanta = '' }) {
  return (
    <div className={`stat ${varijanta}`}>
      <span className="stat__naslov">{naslov}</span>
      <span className="stat__vrednost">{vrednost}</span>
      {opis && <span className="stat__opis">{opis}</span>}
    </div>
  )
}

export default function Statistika({ s }) {
  const procenat = (n) => (s.ukupno ? `${Math.round((n / s.ukupno) * 100)}% prijavljenih` : '')
  return (
    <section className="stats">
      <Kartica naslov="Preuzeto radova" vrednost={s.preuzeto} opis={`od ${s.ukupno} prijavljenih`} varijanta="stat--plavo" />
      <Kartica naslov="Predato radova" vrednost={s.predato} opis={procenat(s.predato)} varijanta="stat--zeleno" />
      <Kartica naslov="U izradi" vrednost={s.uIzradi} opis={s.nijePreuzelo ? `${s.nijePreuzelo} nije preuzelo` : 'svi su preuzeli'} varijanta="stat--narandzasto" />
      <Kartica
        naslov="Prosečno vreme izrade"
        vrednost={formatTrajanje(s.prosekIzrade)}
        opis={
          s.prosekIzrade == null
            ? 'još nema predatih radova'
            : `na osnovu ${s.predato} predatih`
        }
        varijanta="stat--ljubicasto"
      />
    </section>
  )
}
