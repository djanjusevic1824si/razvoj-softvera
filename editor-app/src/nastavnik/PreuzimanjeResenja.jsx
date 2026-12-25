import {useState} from 'react'
import {api} from '../shared/api.js'
import IzborIspita from './IzborIspita.jsx'
import {bezbednoIme, formatVreme, PRAZAN_IZBOR, preuzmiBajtove, punaPutanja, upitZaResenja} from './nastavnikApi.js'

function PreuzimanjeResenja() {
    const [izbor, setIzbor] = useState(PRAZAN_IZBOR)
    const [ucionica, setUcionica] = useState('')
    const [student, setStudent] = useState('')
    const [resenja, setResenja] = useState(null)
    const [napredak, setNapredak] = useState('')
    const [greske, setGreske] = useState([])
    const [radi, setRadi] = useState(false)

    async function pretrazi(e) {
        e.preventDefault()
        setNapredak('')
        setGreske([])
        try {
            setResenja(await api(upitZaResenja(izbor, {ucionica, student})))
        } catch (err) {
            setGreske([err.message])
        }
    }

    async function preuzmi() {
        const folder = await window.sistem.izaberiFolder()
        if (!folder) return
        setRadi(true)
        const nove = []
        for (let i = 0; i < resenja.length; i++) {
            const r = resenja[i]
            const ime = bezbednoIme(`${r.studijskiProgram}_${r.broj}_${r.godinaUpisa}_${r.prezime}_${r.ime}`)
            setNapredak(`Preuzimam ${i + 1} / ${resenja.length}: ${ime}`)
            try {
                const bajtovi = await preuzmiBajtove(`/radovi/${r.radId}/preuzmi-resenje`)
                await window.sistem.raspakujZip(bajtovi, punaPutanja(folder, `${bezbednoIme(r.grupa)}/${ime}`))
            } catch (err) {
                nove.push(`${ime}: ${err.message}`)
            }
        }
        setGreske(nove)
        setNapredak(`Gotovo: ${resenja.length - nove.length} od ${resenja.length} rešenja raspakovano u ${folder}`)
        setRadi(false)
    }

    return (
        <div className="nastavnik-forma">
            <h2>Preuzimanje rešenja</h2>

            <form onSubmit={pretrazi}>
                <IzborIspita vrednost={izbor} onPromena={setIzbor} saGrupom opcionalno/>
                <div className="izbor-ispita">
                    <label>
                        Učionica
                        <input value={ucionica} onChange={(e) => setUcionica(e.target.value)} placeholder="npr. RAF1"/>
                    </label>
                    <label>
                        Student
                        <input value={student} onChange={(e) => setStudent(e.target.value)}
                               placeholder="ime, prezime ili RN 12/2023"/>
                    </label>
                </div>
                <button type="submit" disabled={!izbor.ispitId}>Prikaži rešenja</button>
            </form>

            {resenja && (
                <>
                    <h3>Pronađeno: {resenja.length}</h3>
                    {resenja.length > 0 && (
                        <>
                            <table className="tabela">
                                <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Indeks</th>
                                    <th>Grupa</th>
                                    <th>Predato</th>
                                    <th>Poeni</th>
                                </tr>
                                </thead>
                                <tbody>
                                {resenja.map((r) => (
                                    <tr key={r.predajaId}>
                                        <td>{r.ime} {r.prezime}</td>
                                        <td>{r.studijskiProgram} {r.broj}/{r.godinaUpisa}</td>
                                        <td>{r.grupa}</td>
                                        <td>{formatVreme(r.vremePredaje)}</td>
                                        <td>{r.poeni ?? '—'}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                            <button onClick={preuzmi} disabled={radi}>
                                {radi ? 'Preuzimam...' : 'Preuzmi i raspakuj u folder...'}
                            </button>
                        </>
                    )}
                </>
            )}

            {napredak && <p className="info">{napredak}</p>}
            {greske.length > 0 && <ul className="greska">{greske.map((g) => <li key={g}>{g}</li>)}</ul>}
        </div>
    )
}

export default PreuzimanjeResenja
