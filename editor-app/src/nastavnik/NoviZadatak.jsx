import {useEffect, useState} from 'react'
import {api} from '../shared/api.js'
import IzborIspita from './IzborIspita.jsx'
import {posaljiFormu, PRAZAN_IZBOR, sadrzaj} from './nastavnikApi.js'

const PRAZAN_ZADATAK = {naziv: '', opis: ''}

function NoviZadatak() {
    const [izbor, setIzbor] = useState(PRAZAN_IZBOR)
    const [novi, setNovi] = useState(PRAZAN_ZADATAK)
    const [izmena, setIzmena] = useState(null)
    const [grupa, setGrupa] = useState('')
    const [folder, setFolder] = useState(null)
    const [grupeTermina, setGrupeTermina] = useState([])
    const [poruka, setPoruka] = useState({tip: '', tekst: ''})
    const [radi, setRadi] = useState(false)

    useEffect(() => {
        if (!izbor.terminId) return
        let aktivan = true
        sadrzaj(`/grupe/termin/${izbor.terminId}?size=1000`)
            .then((lista) => aktivan && setGrupeTermina(lista))
            .catch((e) => aktivan && setPoruka({tip: 'greska', tekst: e.message}))
        return () => {
            aktivan = false
        }
    }, [izbor.terminId])

    const vidljiveGrupe = grupeTermina.filter((g) => String(g.terminId) === String(izbor.terminId))
    const postojeca = vidljiveGrupe.find((g) => g.naziv.toLowerCase() === grupa.trim().toLowerCase())
    const grupaId = postojeca?.id
    const zadatakId = postojeca?.zadatakId

    useEffect(() => {
        if (!grupaId) return
        let aktivan = true
        Promise.all([
            api(`/zadaci/${zadatakId}`),
            api(`/monitoring?ispitId=${izbor.ispitId}&grupaId=${grupaId}`),
        ])
            .then(([zadatak, radovi]) => aktivan && setIzmena({
                grupaId,
                naziv: zadatak.naziv,
                opis: zadatak.opis ?? '',
                uIzradi: radovi.filter((r) => r.status === 'PREUZET').length,
                saSacuvanim: radovi.filter((r) => r.status === 'PREUZET' && r.brojPredaja > 0).length,
                predato: radovi.filter((r) => r.status === 'PREDAT').length,
            }))
            .catch((e) => aktivan && setPoruka({tip: 'greska', tekst: e.message}))
        return () => {
            aktivan = false
        }
    }, [grupaId, zadatakId, izbor.ispitId])

    const ucitana = postojeca && izmena?.grupaId === grupaId ? izmena : null
    const podaci = postojeca ? (ucitana ?? PRAZAN_ZADATAK) : novi

    function promeni(polje, vrednost) {
        if (postojeca) setIzmena((stara) => ({...stara, [polje]: vrednost}))
        else setNovi((stari) => ({...stari, [polje]: vrednost}))
    }

    async function izaberiFolder() {
        const izabran = await window.sistem.izaberiFolder()
        if (izabran) setFolder(izabran)
    }

    async function posalji(e) {
        e.preventDefault()
        setRadi(true)
        try {
            const forma = new FormData()
            forma.append('naziv', podaci.naziv.trim())
            if (podaci.opis.trim()) forma.append('opis', podaci.opis.trim())
            if (folder) {
                setPoruka({tip: 'info', tekst: 'Pakujem folder u zip...'})
                const bajtovi = await window.sistem.spakujZip(folder)
                forma.append('fajl', new Blob([bajtovi], {type: 'application/zip'}), 'projekat.zip')
            }

            setPoruka({tip: 'info', tekst: 'Šaljem zadatak na server...'})
            if (postojeca) {
                const zadatak = await posaljiFormu(`/zadaci/${zadatakId}/projekat`, forma, 'PUT')
                setPoruka({
                    tip: 'uspeh',
                    tekst: `Zadatak "${zadatak.naziv}" za grupu ${postojeca.naziv} je izmenjen` +
                        (folder ? ' i početni kod je zamenjen.' : ', početni kod je ostao isti.'),
                })
            } else {
                const zadatak = await posaljiFormu('/zadaci/add', forma)
                const telo = {naziv: grupa.trim(), terminId: Number(izbor.terminId), zadatakId: zadatak.id}
                await api('/grupe/add', {method: 'POST', body: JSON.stringify(telo)})
                setPoruka({
                    tip: 'uspeh',
                    tekst: `Zadatak "${zadatak.naziv}" je postavljen i dodeljen grupi ${telo.naziv}.`,
                })
                setNovi(PRAZAN_ZADATAK)
                setGrupa('')
            }
            setFolder(null)
            setGrupeTermina(await sadrzaj(`/grupe/termin/${izbor.terminId}?size=1000`))
        } catch (err) {
            setPoruka({tip: 'greska', tekst: err.message})
        } finally {
            setRadi(false)
        }
    }

    const spremno = izbor.terminId && grupa.trim() && podaci.naziv.trim() && !radi
        && (postojeca ? ucitana : folder)

    return (
        <form className="nastavnik-forma" onSubmit={posalji}>
            <h2>{postojeca ? 'Izmena zadatka' : 'Novi zadatak'}</h2>

            <IzborIspita vrednost={izbor} onPromena={setIzbor}/>

            <label>
                Grupa
                <input
                    list="grupe-termina"
                    value={grupa}
                    onChange={(e) => {
                        setGrupa(e.target.value)
                        setPoruka({tip: '', tekst: ''})
                    }}
                    placeholder="nova grupa, ili postojeća za izmenu zadatka"
                    disabled={!izbor.terminId}
                />
                <datalist id="grupe-termina">
                    {vidljiveGrupe.map((g) => <option key={g.id} value={g.naziv}/>)}
                </datalist>
            </label>

            {ucitana && (
                <p className="info">
                    Grupa {postojeca.naziv} već ima zadatak, pa menjaš postojeći.
                    {ucitana.uIzradi > 0 && ` U izradi: ${ucitana.uIzradi}. Novi kod dobijaju tek kad ponovo preuzmu projekat.`}
                    {ucitana.saSacuvanim > 0 && ` Ko već ima sačuvanu verziju na serveru (${ucitana.saSacuvanim}), dobija nju, a ne novi kod.`}
                    {ucitana.predato > 0 && ` Već predato: ${ucitana.predato}. Predata rešenja se ne menjaju.`}
                </p>
            )}

            <label>
                Naziv zadatka
                <input
                    value={podaci.naziv}
                    maxLength={255}
                    disabled={postojeca && !ucitana}
                    onChange={(e) => promeni('naziv', e.target.value)}
                />
            </label>

            <label>
                Opis
                <textarea
                    rows={3}
                    value={podaci.opis}
                    maxLength={255}
                    disabled={postojeca && !ucitana}
                    onChange={(e) => promeni('opis', e.target.value)}
                />
            </label>

            <div className="forma-red">
                <button type="button" onClick={izaberiFolder}>Izaberi folder projekta</button>
                <span
                    className="putanja">{folder ?? (postojeca ? 'ostaje trenutni početni kod' : 'folder nije izabran')}</span>
            </div>

            <button type="submit" disabled={!spremno}>
                {radi ? 'Šaljem...' : postojeca ? 'Sačuvaj izmene' : 'Postavi zadatak'}
            </button>

            {poruka.tekst && <p className={poruka.tip}>{poruka.tekst}</p>}
        </form>
    )
}

export default NoviZadatak