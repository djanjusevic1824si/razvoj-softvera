import {useCallback, useMemo, useState} from 'react'
import {api} from '../shared/api.js'
import CodeEditor from '../shared/CodeEditor.jsx'
import TodoPanel from '../shared/components/TodoPanel.jsx'
import {findTodos} from '../shared/utils/todo.js'
import IzborIspita from './IzborIspita.jsx'
import {
    formatVreme,
    PRAZAN_IZBOR,
    preuzmiBajtove,
    punaPutanja,
    relativnaPutanja,
    sadrzaj,
    upitZaResenja,
} from './nastavnikApi.js'


const TEKST = /\.(java|js|jsx|ts|tsx|py|c|h|cpp|hpp|cs|go|kt|rb|php|sql|html|css|xml|ya?ml|properties|sh|md|txt)$/i

function sviFajlovi(stavke) {
    return stavke.flatMap((s) => (s.tip === 'folder' ? sviFajlovi(s.deca) : [s]))
}

function PregledResenja() {
    const [izbor, setIzbor] = useState(PRAZAN_IZBOR)
    const [resenja, setResenja] = useState([])
    const [aktivno, setAktivno] = useState(null)
    const [folder, setFolder] = useState(null)
    const [komentari, setKomentari] = useState([])
    const [todoOznake, setTodoOznake] = useState([])
    const [nacrt, setNacrt] = useState(null)
    const [poeni, setPoeni] = useState('')
    const [skokNa, setSkokNa] = useState(null)
    const [poruka, setPoruka] = useState({tip: '', tekst: ''})
    const [radi, setRadi] = useState(false)

    async function ucitajListu() {
        setPoruka({tip: '', tekst: ''})
        try {
            setResenja(await api(upitZaResenja(izbor)))
        } catch (e) {
            setPoruka({tip: 'greska', tekst: e.message})
        }
    }

    async function ucitajKomentare(radId) {
        setKomentari(await sadrzaj(`/komentari/rad/${radId}?size=1000&sort=id`))
    }

    async function otvori(r) {
        setRadi(true)
        setPoruka({tip: 'info', tekst: 'Preuzimam rešenje...'})
        try {
            const bajtovi = await preuzmiBajtove(`/radovi/${r.radId}/preuzmi-resenje`)
            const cilj = await window.sistem.napraviRadniFolder(`pregled_rad_${r.radId}`)
            await window.sistem.raspakujZip(bajtovi, cilj)

            const stablo = await window.sistem.citajStablo(cilj)
            const fajlovi = await Promise.all(
                sviFajlovi(stablo)
                    .filter((f) => TEKST.test(f.ime))
                    .map(async (f) => ({putanja: f.putanja, sadrzaj: await window.sistem.citajFajl(f.putanja)}))
            )
            setTodoOznake(findTodos(fajlovi))
            await ucitajKomentare(r.radId)

            setFolder(cilj)
            setAktivno(r)
            setPoeni(r.poeni ?? '')
            setNacrt(null)
            setSkokNa(null)
            setPoruka({tip: '', tekst: ''})
        } catch (e) {
            setPoruka({tip: 'greska', tekst: e.message})
        } finally {
            setRadi(false)
        }
    }

    const komentarOznake = useMemo(() => {
        if (!folder) return []
        return komentari.flatMap((k) => {
            const putanja = punaPutanja(folder, k.putanjaFajla)
            const kraj = Math.min(k.linijaDo ?? k.linijaOd, k.linijaOd + 50)
            const linije = []
            for (let l = k.linijaOd; l <= kraj; l++) {
                linije.push({putanja, linija: l, tekst: k.tekst, vrsta: 'komentar', id: k.id})
            }
            return linije
        })
    }, [komentari, folder])

    const oznake = useMemo(() => [...todoOznake, ...komentarOznake], [todoOznake, komentarOznake])

    const klikNaLiniju = useCallback((putanja, linija) => {
        const postojeci = komentari.find((k) =>
            punaPutanja(folder, k.putanjaFajla) === putanja && linija >= k.linijaOd && linija <= k.linijaDo
        )
        setNacrt(postojeci
            ? {
                id: postojeci.id,
                putanja,
                linijaOd: postojeci.linijaOd,
                linijaDo: postojeci.linijaDo,
                tekst: postojeci.tekst
            }
            : {id: null, putanja, linijaOd: linija, linijaDo: linija, tekst: ''})
    }, [komentari, folder])

    async function sacuvajKomentar(e) {
        e.preventDefault()
        const telo = {
            putanjaFajla: relativnaPutanja(folder, nacrt.putanja),
            linijaOd: Number(nacrt.linijaOd),
            linijaDo: Number(nacrt.linijaDo),
            tekst: nacrt.tekst.trim(),
        }
        try {
            if (nacrt.id) {
                await api(`/komentari/${nacrt.id}`, {method: 'PUT', body: JSON.stringify(telo)})
            } else {
                await api('/komentari/add', {method: 'POST', body: JSON.stringify({...telo, radId: aktivno.radId})})
            }
            setNacrt(null)
            await ucitajKomentare(aktivno.radId)
        } catch (err) {
            setPoruka({tip: 'greska', tekst: err.message})
        }
    }

    async function obrisiKomentar(id) {
        try {
            await api(`/komentari/${id}`, {method: 'DELETE'})
            setNacrt(null)
            await ucitajKomentare(aktivno.radId)
        } catch (err) {
            setPoruka({tip: 'greska', tekst: err.message})
        }
    }

    async function sacuvajPoene(e) {
        e.preventDefault()
        try {
            const rad = await api(`/predaje/${aktivno.predajaId}/ocena`, {
                method: 'PUT',
                body: JSON.stringify({poeni: Number(poeni)}),
            })
            setResenja((lista) => lista.map((r) =>
                r.radId === rad.id ? {...r, poeni: rad.poeni, vremeOcenjivanja: rad.vremeOcenjivanja} : r
            ))
            setAktivno((a) => ({...a, poeni: rad.poeni}))
            setPoruka({tip: 'uspeh', tekst: 'Poeni su sačuvani.'})
        } catch (err) {
            setPoruka({tip: 'greska', tekst: err.message})
        }
    }

    return (
        <div>
            <h2>Pregled i ocenjivanje</h2>

            <div className="forma-red">
                <IzborIspita vrednost={izbor} onPromena={setIzbor} saGrupom opcionalno/>
                <button onClick={ucitajListu} disabled={!izbor.ispitId}>Prikaži rešenja</button>
            </div>

            {poruka.tekst && <p className={poruka.tip}>{poruka.tekst}</p>}

            {resenja.length > 0 && (
                <table className="tabela">
                    <thead>
                    <tr>
                        <th>Student</th>
                        <th>Indeks</th>
                        <th>Grupa</th>
                        <th>Predato</th>
                        <th>Poeni</th>
                        <th></th>
                    </tr>
                    </thead>
                    <tbody>
                    {resenja.map((r) => (
                        <tr key={r.predajaId} className={aktivno?.predajaId === r.predajaId ? 'aktivan' : ''}>
                            <td>{r.ime} {r.prezime}</td>
                            <td>{r.studijskiProgram} {r.broj}/{r.godinaUpisa}</td>
                            <td>{r.grupa}</td>
                            <td>{formatVreme(r.vremePredaje)}</td>
                            <td>{r.poeni ?? '—'}</td>
                            <td>
                                <button onClick={() => otvori(r)} disabled={radi}>Otvori</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}

            {aktivno && folder && (
                <section className="pregled">
                    <h3>
                        {aktivno.ime} {aktivno.prezime} · {aktivno.studijskiProgram} {aktivno.broj}/{aktivno.godinaUpisa} ·
                        grupa {aktivno.grupa}
                    </h3>

                    <form className="forma-red" onSubmit={sacuvajPoene}>
                        <label>
                            Poeni
                            <input type="number" min="0" max="130" step="0.1" value={poeni}
                                   onChange={(e) => setPoeni(e.target.value)}/>
                        </label>
                        <button type="submit" disabled={poeni === ''}>Sačuvaj poene</button>
                    </form>

                    <p className="napomena">Klik na broj linije dodaje komentar ili otvara postojeći.</p>

                    <div className="pregled-raspored">
                        <div className="pregled-editor">
                            <CodeEditor
                                key={folder}
                                folder={folder}
                                readOnly
                                oznake={oznake}
                                onKlikNaLiniju={klikNaLiniju}
                                skokNa={skokNa}
                            />
                        </div>

                        <aside className="pregled-strana">
                            {nacrt && (
                                <form className="okvir" onSubmit={sacuvajKomentar}>
                                    <strong>{nacrt.id ? 'Izmena komentara' : 'Novi komentar'}</strong>
                                    <small className="putanja">{relativnaPutanja(folder, nacrt.putanja)}</small>
                                    <div className="forma-red">
                                        <label>
                                            od
                                            <input type="number" min="1" value={nacrt.linijaOd}
                                                   onChange={(e) => setNacrt({...nacrt, linijaOd: e.target.value})}/>
                                        </label>
                                        <label>
                                            do
                                            <input type="number" min={nacrt.linijaOd} value={nacrt.linijaDo}
                                                   onChange={(e) => setNacrt({...nacrt, linijaDo: e.target.value})}/>
                                        </label>
                                    </div>
                                    <textarea rows={4} autoFocus value={nacrt.tekst}
                                              onChange={(e) => setNacrt({...nacrt, tekst: e.target.value})}/>
                                    <div className="forma-red">
                                        <button type="submit" disabled={!nacrt.tekst.trim()}>Sačuvaj</button>
                                        {nacrt.id && (
                                            <button type="button"
                                                    onClick={() => obrisiKomentar(nacrt.id)}>Obriši</button>
                                        )}
                                        <button type="button" onClick={() => setNacrt(null)}>Otkaži</button>
                                    </div>
                                </form>
                            )}

                            <h4>Komentari ({komentari.length})</h4>
                            <ul className="lista-komentara">
                                {komentari.map((k) => (
                                    <li key={k.id}>
                                        <button
                                            type="button"
                                            className="link"
                                            onClick={() => setSkokNa({
                                                putanja: punaPutanja(folder, k.putanjaFajla),
                                                linija: k.linijaOd
                                            })}
                                        >
                                            {k.putanjaFajla}:{k.linijaOd}{k.linijaDo !== k.linijaOd && `–${k.linijaDo}`}
                                        </button>
                                        <div>{k.tekst}</div>
                                    </li>
                                ))}
                            </ul>

                            <TodoPanel
                                oznake={todoOznake}
                                onSkok={(o) => setSkokNa({putanja: o.putanja, linija: o.linija})}
                            />
                        </aside>
                    </div>
                </section>
            )}
        </div>
    )
}

export default PregledResenja
