import { useEffect, useState } from 'react'
import { api } from '../shared/api.js'
import MojRad from './MojRad.jsx'

function MojiRadovi() {
    const [radovi, setRadovi] = useState([])
    const [ucitava, setUcitava] = useState(true)
    const [greska, setGreska] = useState('')
    const [otvoren, setOtvoren] = useState(null)

    useEffect(() => {
        async function ucitaj() {
            try {
                setRadovi(await api('/polaganje/moji-radovi'))
            } catch (err) {
                setGreska(err.message)
            } finally {
                setUcitava(false)
            }
        }
        ucitaj()
    }, [])

    if (otvoren) return <MojRad rad={otvoren} onNazad={() => setOtvoren(null)} />
    if (ucitava) return <p>Učitavam...</p>
    if (greska) return <p style={{ color: 'red' }}>{greska}</p>
    if (radovi.length === 0) return <p>Još nemaš nijedan rad.</p>

    return (
        <div style={{ padding: 16 }}>
            <h2>Moji radovi</h2>
            <table style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                <tr>
                    <th>Predmet</th>
                    <th>Rok</th>
                    <th>Zadatak</th>
                    <th>Status</th>
                    <th>Poeni</th>
                    <th></th>
                </tr>
                </thead>
                <tbody>
                {radovi.map((r) => (
                    <tr key={r.radId}>
                        <td>{r.predmet}</td>
                        <td>{r.rok}</td>
                        <td>{r.nazivZadatka}</td>
                        <td>{r.statusRada === 'PREDAT' ? 'Predat' : 'U izradi'}</td>
                        <td>{r.poeni ?? 'Nije ocenjeno'}</td>
                        <td>
                            {r.statusRada === 'PREDAT' && (
                                <button onClick={() => setOtvoren(r)}>Otvori</button>
                            )}
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    )
}

export default MojiRadovi