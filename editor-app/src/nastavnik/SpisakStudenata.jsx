import {useCallback, useEffect, useState} from 'react'
import {api} from '../shared/api.js'
import IzborIspita from './IzborIspita.jsx'
import {parsirajSpisak} from './csv.js'
import {PRAZAN_IZBOR, sadrzaj} from './nastavnikApi.js'

function SpisakStudenata() {
    const [izbor, setIzbor] = useState(PRAZAN_IZBOR)
    const [ucitano, setUcitano] = useState(null)
    const [rezultat, setRezultat] = useState(null)
    const [prijavljeni, setPrijavljeni] = useState([])
    const [programi, setProgrami] = useState({})
    const [poruka, setPoruka] = useState('')

    useEffect(() => {
        api('/studijski-programi/all')
            .then((lista) => setProgrami(Object.fromEntries(lista.map((p) => [p.id, p.oznaka]))))
            .catch(() => {
            })
    }, [])

    const ucitajPrijavljene = useCallback(async (ispitId) => {
        try {
            setPrijavljeni(await sadrzaj(`/prijave/ispit/${ispitId}?size=1000`))
        } catch (e) {
            setPoruka(e.message)
        }
    }, [])

    useEffect(() => {
        if (izbor.ispitId) ucitajPrijavljene(izbor.ispitId)
    }, [izbor.ispitId, ucitajPrijavljene])

    async function izaberiCsv(e) {
        const fajl = e.target.files[0]
        e.target.value = ''
        if (!fajl) return
        const {stavke, greske} = parsirajSpisak(await fajl.text())
        setUcitano({imeFajla: fajl.name, stavke, greske})
        setRezultat(null)
        setPoruka('')
    }

    async function posalji() {
        try {
            const rez = await api(`/prijave/ispit/${izbor.ispitId}/unesi-spisak`, {
                method: 'POST',
                body: JSON.stringify({spisakIndeksa: ucitano.stavke}),
            })
            setRezultat(rez)
            setUcitano(null)
            await ucitajPrijavljene(izbor.ispitId)
        } catch (e) {
            setPoruka(e.message)
        }
    }

    const lista = izbor.ispitId ? prijavljeni : []

    return (
        <div className="nastavnik-forma">
            <h2>Spisak prijavljenih studenata</h2>
            <IzborIspita vrednost={izbor} onPromena={setIzbor} saTerminom={false}/>

            <label>
                CSV fajl (program,broj,godina ili "RN 12/2023" po redu)
                <input type="file" accept=".csv,.txt" onChange={izaberiCsv} disabled={!izbor.ispitId}/>
            </label>

            {ucitano && (
                <div className="okvir">
                    <p>
                        <strong>{ucitano.imeFajla}</strong>: {ucitano.stavke.length} ispravnih redova
                        {ucitano.greske.length > 0 && `, ${ucitano.greske.length} neispravnih`}
                    </p>
                    {ucitano.greske.length > 0 && (
                        <ul className="greska">{ucitano.greske.map((g) => <li key={g}>{g}</li>)}</ul>
                    )}
                    <button onClick={posalji} disabled={ucitano.stavke.length === 0}>
                        Pošalji spisak na server
                    </button>
                </div>
            )}

            {rezultat && (
                <div className="okvir">
                    <p className="uspeh">Dodato: {rezultat.dodato}</p>
                    {rezultat.greske.length > 0 && (
                        <ul className="greska">{rezultat.greske.map((g) => <li key={g}>{g}</li>)}</ul>
                    )}
                </div>
            )}

            {poruka && <p className="greska">{poruka}</p>}

            {izbor.ispitId && (
                <>
                    <h3>Prijavljeni ({lista.length})</h3>
                    <table className="tabela">
                        <thead>
                        <tr>
                            <th>Indeks</th>
                            <th>Ime</th>
                            <th>Prezime</th>
                        </tr>
                        </thead>
                        <tbody>
                        {lista.map((p) => (
                            <tr key={p.id}>
                                <td>{programi[p.studijskiProgramId] ?? '?'} {p.brojIndeksa}/{p.godinaUpisa}</td>
                                <td>{p.ime}</td>
                                <td>{p.prezime}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    )
}

export default SpisakStudenata
