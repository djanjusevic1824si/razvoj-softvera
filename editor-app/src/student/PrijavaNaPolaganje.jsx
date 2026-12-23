import { useEffect, useState } from "react";
import { api } from "../shared/api.js";


function formatirajVreme(tekst){
    return new Date(tekst).toLocaleString('sr-RS', { dateStyle: 'short', timeStyle: 'short'})
}

function PrijavaNaPolaganje({ onPrijavljen }){
    const [termini, setTermini] = useState([])
    const [predmeti, setPredmeti] = useState({})
    const [grupe, setGrupe] = useState([])
    const [terminId, setTerminId] = useState('')
    const [grupaId, setGrupaId] = useState('')
    const [ucionica, setUcionica] = useState('')
    const [ime, setIme] = useState('')
    const [prezime, setPrezime] = useState('')
    const [indeks, setIndeks] = useState('')
    const [izNaloga, setIzNaloga] = useState(false)
    const [greska, setGreska] = useState('')
    const [salje, setSalje] = useState(false)


    useEffect(() => {
        async function ucitaj() {
            try {
                const [listaTermina, listaPredmeta] = await Promise.all([
                    api('/termini/all'),
                    api('/predmeti/all')
                ])
                const mapa = {}
                for (const p of listaPredmeta) mapa[p.id] = p.naziv
                setPredmeti(mapa)
                setTermini(listaTermina)
            } catch (err) {
                setGreska(err.message)
            }
        }
        ucitaj()
    }, [])

    useEffect(() => {
        if (!terminId) return
        async function ucitajGrupe() {
            try {
                const strana = await api('/grupe/termin/' + terminId)
                setGrupe(strana.content)
            } catch (err) {
                setGreska(err.message)
            }
        }
        ucitajGrupe()
    }, [terminId])

    useEffect(() => {
        async function popuniIzNaloga() {
            const nalog = await window.sistem.procitajNalog()
            if (!nalog) return
            setIme(nalog.inicijal + '.')
            setPrezime(nalog.prezime)
            setIndeks(nalog.smer + ' ' + nalog.broj + '/' + nalog.godinaUpisa)
            setIzNaloga(true)
        }
        popuniIzNaloga()
    }, [])

    function promeniTermin(e) {
        setTerminId(e.target.value)
        setGrupaId('')
        setGrupe([])
    }

    async function pocni(e){
        e.preventDefault()
        setGreska('')
        setSalje(true)
        try {
            const polaganje = await api('/polaganje/start', {
                method: 'POST',
                body: JSON.stringify({
                terminId: Number(terminId),
                grupaId: Number(grupaId),
                ucionica
                })
            })
            onPrijavljen(polaganje)
        } catch (err) {
            setGreska(err.message)
            setSalje(false)
        }
    }

    const polje = { display: 'flex', flexDirection: 'column', gap: 4}

    return (
        <form onSubmit={pocni} style={{maxWidth: 420, padding: 16, display: 'flex', flexDirection: 'column', gap: 12}}>
            <h2>Prijava na polaganje</h2>

            {izNaloga && <p>Podaci su popunjeni iz naloga na računaru.</p>}

            <label style={polje}>
                Ime
                <input value={ime} onChange={(e) => setIme(e.target.value)} required />
            </label>
            <label style={polje}>
                Prezime
                <input value={prezime} onChange={(e) => setPrezime(e.target.value)} required />
            </label>
            <label style={polje}>
                Indeks
                <input value={indeks} onChange={(e) => setIndeks(e.target.value)} placeholder="npr. SI 18/2024" required />
            </label>

            <label style={polje}>
                Termin
                <select value={terminId} onChange={promeniTermin} required>
                    <option value="">-- izaberi termin --</option>
                    {termini.map((t) => (
                        <option key={t.id} value={t.id}>
                            {predmeti[t.ispit?.predmetId] ?? 'Termin ' + t.id} - {formatirajVreme(t.pocetakIzrade)}
                        </option>
                    ))}
                </select>
            </label>
            <label style={polje}>
                Grupa
                <select value={grupaId} onChange={(e) => setGrupaId(e.target.value)} required disabled={!terminId}>
                    <option value="">-- izaberi grupu --</option>
                    {grupe.map((g) => (
                        <option key={g.id} value={g.id}>{g.naziv}</option>
                    ))}
                </select>
            </label>

            <label style={polje}>
                Ucionica
                <input value={ucionica} onChange={(e) => setUcionica(e.target.value)} placeholder="npr. RAF1"/>
            </label>

            <button type="submit" disabled={salje}>
                {salje ? 'Prijavljujem...' : 'Pocni polaganje'}
            </button>
            {greska && <p style={{color: 'red'}}>{greska}</p>}

        </form>
    )
}

export default PrijavaNaPolaganje