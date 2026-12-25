import {useEffect, useState} from 'react'
import {api} from '../shared/api.js'
import {sadrzaj} from './nastavnikApi.js'

function formatTermina(t) {
    const od = new Date(t.pocetakIzrade)
    const kraj = new Date(t.krajIzrade)
    const sat = {hour: '2-digit', minute: '2-digit'}
    return `${od.toLocaleDateString('sr-RS')} ${od.toLocaleTimeString('sr-RS', sat)}–${kraj.toLocaleTimeString('sr-RS', sat)}`
}

function IzborIspita({vrednost, onPromena, saTerminom = true, saGrupom = false, opcionalno = false}) {
    const [predmeti, setPredmeti] = useState([])
    const [rokovi, setRokovi] = useState([])
    const [termini, setTermini] = useState([])
    const [grupe, setGrupe] = useState([])
    const [poruka, setPoruka] = useState('')

    useEffect(() => {
        api('/predmeti/all').then(setPredmeti).catch((e) => setPoruka(e.message))
        api('/ispitni-rokovi/all').then(setRokovi).catch((e) => setPoruka(e.message))
    }, [])

    useEffect(() => {
        if (!saTerminom || !vrednost.ispitId) return
        let aktivan = true
        sadrzaj(`/termini/ispit/${vrednost.ispitId}?size=1000`)
            .then((lista) => aktivan && setTermini(lista))
            .catch((e) => aktivan && setPoruka(e.message))
        return () => {
            aktivan = false
        }
    }, [saTerminom, vrednost.ispitId])

    useEffect(() => {
        if (!saGrupom || !vrednost.terminId) return
        let aktivan = true
        sadrzaj(`/grupe/termin/${vrednost.terminId}?size=1000`)
            .then((lista) => aktivan && setGrupe(lista))
            .catch((e) => aktivan && setPoruka(e.message))
        return () => {
            aktivan = false
        }
    }, [saGrupom, vrednost.terminId])

    async function promeniPredmetIliRok(polje, izabrano) {
        const novo = {...vrednost, [polje]: izabrano, ispitId: null, terminId: '', grupaId: ''}
        onPromena(novo)
        setPoruka('')
        if (!novo.predmetId || !novo.rokId) return
        try {
            const ispiti = await sadrzaj(`/ispiti/rok/${novo.rokId}?size=1000`)
            const ispit = ispiti.find((i) => String(i.predmetId) === String(novo.predmetId))
            if (ispit) onPromena({...novo, ispitId: ispit.id})
            else setPoruka('Za izabrani predmet i ispitni rok ne postoji ispit.')
        } catch (e) {
            setPoruka(e.message)
        }
    }

    const prazno = opcionalno ? '— svi —' : '— izaberi —'
    const vidljiviTermini = vrednost.ispitId ? termini : []
    const vidljiveGrupe = vrednost.terminId ? grupe : []

    return (
        <div className="izbor-ispita">
            <label>
                Predmet
                <select value={vrednost.predmetId} onChange={(e) => promeniPredmetIliRok('predmetId', e.target.value)}>
                    <option value="">— izaberi —</option>
                    {predmeti.map((p) => (
                        <option key={p.id} value={p.id}>{p.sifra} – {p.naziv}</option>
                    ))}
                </select>
            </label>

            <label>
                Ispitni rok
                <select value={vrednost.rokId} onChange={(e) => promeniPredmetIliRok('rokId', e.target.value)}>
                    <option value="">— izaberi —</option>
                    {rokovi.map((r) => (
                        <option key={r.id} value={r.id}>{r.naziv} {r.skolskaGodina}</option>
                    ))}
                </select>
            </label>

            {saTerminom && (
                <label>
                    Termin
                    <select
                        value={vrednost.terminId}
                        disabled={!vrednost.ispitId}
                        onChange={(e) => onPromena({...vrednost, terminId: e.target.value, grupaId: ''})}
                    >
                        <option value="">{prazno}</option>
                        {vidljiviTermini.map((t) => (
                            <option key={t.id} value={t.id}>{formatTermina(t)}</option>
                        ))}
                    </select>
                </label>
            )}

            {saGrupom && (
                <label>
                    Grupa
                    <select
                        value={vrednost.grupaId}
                        disabled={!vrednost.terminId}
                        onChange={(e) => onPromena({...vrednost, grupaId: e.target.value})}
                    >
                        <option value="">{prazno}</option>
                        {vidljiveGrupe.map((g) => (
                            <option key={g.id} value={g.id}>{g.naziv} ({g.nazivZadatka})</option>
                        ))}
                    </select>
                </label>
            )}

            {poruka && <p className="greska">{poruka}</p>}
        </div>
    )
}

export default IzborIspita