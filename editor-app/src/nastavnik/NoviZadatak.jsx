import { useEffect, useState } from 'react'
import { api } from '../shared/api.js'
import IzborIspita from './IzborIspita.jsx'
import { PRAZAN_IZBOR, posaljiFormu, sadrzaj } from './nastavnikApi.js'

function NoviZadatak() {
    const [izbor, setIzbor] = useState(PRAZAN_IZBOR)
    const [naziv, setNaziv] = useState('')
    const [opis, setOpis] = useState('')
    const [grupa, setGrupa] = useState('')
    const [folder, setFolder] = useState(null)
    const [grupeTermina, setGrupeTermina] = useState([])
    const [poruka, setPoruka] = useState({ tip: '', tekst: '' })
    const [radi, setRadi] = useState(false)

    useEffect(() => {
        if (!izbor.terminId) return
        let aktivan = true
        sadrzaj(`/grupe/termin/${izbor.terminId}?size=1000`)
            .then((lista) => aktivan && setGrupeTermina(lista))
            .catch(() => {})
        return () => { aktivan = false }
    }, [izbor.terminId])

    async function izaberiFolder() {
        const izabran = await window.sistem.izaberiFolder()
        if (izabran) setFolder(izabran)
    }

    async function posalji(e) {
        e.preventDefault()
        setRadi(true)
        try {
            setPoruka({ tip: 'info', tekst: 'Pakujem folder u zip...' })
            const bajtovi = await window.sistem.spakujZip(folder)

            setPoruka({ tip: 'info', tekst: 'Šaljem zadatak na server...' })
            const forma = new FormData()
            forma.append('naziv', naziv.trim())
            if (opis.trim()) forma.append('opis', opis.trim())
            forma.append('fajl', new Blob([bajtovi], { type: 'application/zip' }), 'projekat.zip')
            const zadatak = await posaljiFormu('/zadaci/add', forma)

            const telo = { naziv: grupa.trim(), terminId: Number(izbor.terminId), zadatakId: zadatak.id }
            const postojeca = vidljiveGrupe.find((g) => g.naziv.toLowerCase() === grupa.trim().toLowerCase())
            if (postojeca) {
                await api(`/grupe/${postojeca.id}`, { method: 'PUT', body: JSON.stringify(telo) })
            } else {
                await api('/grupe/add', { method: 'POST', body: JSON.stringify(telo) })
            }

            setPoruka({
                tip: 'uspeh',
                tekst: `Zadatak "${zadatak.naziv}" je postavljen i dodeljen grupi ${telo.naziv}` +
                    (postojeca ? ' (postojeća grupa je ažurirana).' : '.'),
            })
            setNaziv('')
            setOpis('')
            setFolder(null)
            setGrupeTermina(await sadrzaj(`/grupe/termin/${izbor.terminId}?size=1000`))
        } catch (err) {
            setPoruka({ tip: 'greska', tekst: err.message })
        } finally {
            setRadi(false)
        }
    }

    const vidljiveGrupe = izbor.terminId ? grupeTermina : []
    const spremno = izbor.terminId && naziv.trim() && grupa.trim() && folder && !radi

    return (
        <form className="nastavnik-forma" onSubmit={posalji}>
            <h2>Novi zadatak</h2>

            <IzborIspita vrednost={izbor} onPromena={setIzbor} />

            <label>
                Grupa
                <input
                    list="grupe-termina"
                    value={grupa}
                    onChange={(e) => setGrupa(e.target.value)}
                    placeholder="npr. G1 (postojeća grupa dobija novi zadatak)"
                    disabled={!izbor.terminId}
                />
                <datalist id="grupe-termina">
                    {vidljiveGrupe.map((g) => <option key={g.id} value={g.naziv} />)}
                </datalist>
            </label>

            <label>
                Naziv zadatka
                <input value={naziv} onChange={(e) => setNaziv(e.target.value)} />
            </label>

            <label>
                Opis
                <textarea rows={3} value={opis} onChange={(e) => setOpis(e.target.value)} />
            </label>

            <div className="forma-red">
                <button type="button" onClick={izaberiFolder}>Izaberi folder projekta</button>
                <span className="putanja">{folder ?? 'folder nije izabran'}</span>
            </div>

            <button type="submit" disabled={!spremno}>
                {radi ? 'Šaljem...' : 'Postavi zadatak'}
            </button>

            {poruka.tekst && <p className={poruka.tip}>{poruka.tekst}</p>}
        </form>
    )
}

export default NoviZadatak