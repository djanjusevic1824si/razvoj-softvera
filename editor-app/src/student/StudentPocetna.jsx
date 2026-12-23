import { useCallback, useEffect, useRef, useState } from 'react'
import PrijavaNaPolaganje from './PrijavaNaPolaganje.jsx'
import MojiRadovi from './MojiRadovi.jsx'
import CodeEditor from '../shared/CodeEditor.jsx'
import { api } from '../shared/api.js'
import Tajmer from './Tajmer.jsx'
import { citajTodo } from './citajTodo.js'
import TodoPanel from '../shared/components/TodoPanel.jsx'

const INTERVAL_SLANJA = 60 * 1000

function StudentPocetna() {
    const [prikaz, setPrikaz] = useState('prijava')
    const [polaganje, setPolaganje] = useState(null)
    const [folder, setFolder] = useState(null)
    const [postojeciFolder, setPostojeciFolder] = useState(null)
    const [nesacuvano, setNesacuvano] = useState(false)
    const [predaja, setPredaja] = useState(null)
    const [porukaSlanja, setPorukaSlanja] = useState('')
    const [greska, setGreska] = useState('')
    const [radi, setRadi] = useState(false)
    const [isteklo, setIsteklo] = useState(false)
    const [todo, setTodo] = useState([])
    const [skokNa, setSkokNa] = useState(null)
    const imaPromena = useRef(false)

    const naIzmenu = useCallback((izmenjen) => {
        setNesacuvano(izmenjen)
        if (izmenjen) imaPromena.current = true
    }, [])

    const naIstek = useCallback(() => setIsteklo(true), [])

    async function posalji(tipPredaje) {
        const bajtovi = await window.sistem.spakujZip(folder)
        const forma = new FormData()
        forma.append('tipPredaje', tipPredaje)
        forma.append('fajl', new Blob([bajtovi], { type: 'application/zip' }), 'resenje.zip')

        return api('/polaganje/' + polaganje.radId + '/predaja', {
            method: 'POST',
            body: forma
        })
    }

    useEffect(() => {
        if (!folder || predaja) return

        async function automatskiPosalji() {
            if (!imaPromena.current) return
            imaPromena.current = false
            try {
                const odgovor = await posalji('AUTOMATSKA')
                setPorukaSlanja('Poslednje automatsko slanje: ' + new Date(odgovor.vreme).toLocaleTimeString('sr-RS'))
            } catch (err) {
                imaPromena.current = true
                setPorukaSlanja('Automatsko slanje nije uspelo: ' + err.message)
            }
        }

        const sat = setInterval(automatskiPosalji, INTERVAL_SLANJA)
        return () => clearInterval(sat)
    }, [folder, predaja])

    // kad vreme istekne: sacekaj da se sacuva poslednje otkucano, pa predaj
    useEffect(() => {
        if (!isteklo || !folder || nesacuvano || predaja) return

        async function predajNaKraju() {
            try {
                setPredaja(await posalji('KONACNA'))
            } catch (err) {
                setGreska(err.message)
            }
        }
        predajNaKraju()
    }, [isteklo, folder, nesacuvano, predaja])

    // posle svakog cuvanja ponovo nadji TODO oznake
    useEffect(() => {
        if (!folder || nesacuvano) return
        citajTodo(folder).then(setTodo).catch((err) => setGreska(err.message))
    }, [folder, nesacuvano])
    
    async function skiniSaServera(cilj) {
        const zip = await api('/polaganje/' + polaganje.radId + '/projekat', { kaoBajtove: true })
        await window.sistem.raspakujZip(zip, cilj)
        setFolder(cilj)
    }

    async function preuzmiZadatak() {
        setGreska('')
        setRadi(true)
        try {
            const cilj = await window.sistem.napraviRadniFolder('rad-' + polaganje.radId)
            const postojece = await window.sistem.citajStablo(cilj)
            if (postojece.length === 0) {
                await skiniSaServera(cilj)
            } else {
                setPostojeciFolder(cilj)
            }
        } catch (err) {
            setGreska(err.message)
        } finally {
            setRadi(false)
        }
    }

    async function uzmiVerzijuSaServera() {
        setGreska('')
        setRadi(true)
        try {
            await skiniSaServera(postojeciFolder)
        } catch (err) {
            setGreska(err.message)
        } finally {
            setRadi(false)
        }
    }

    async function predaj() {
        if (!window.confirm('Da li sigurno zelis da predas rad?')) return
        setGreska('')
        setRadi(true)
        try {
            setPredaja(await posalji('KONACNA'))
        } catch (err) {
            setGreska(err.message)
        } finally {
            setRadi(false)
        }
    }

    if (!polaganje) {
        return (
            <div>
                <button onClick={() => setPrikaz('prijava')}>Polaganje</button>
                <button onClick={() => setPrikaz('radovi')}>Moji radovi</button>

                {prikaz === 'prijava' && <PrijavaNaPolaganje onPrijavljen={setPolaganje} />}
                {prikaz === 'radovi' && <MojiRadovi />}
            </div>
        )
    }

    if (predaja) {
        return (
            <div style={{ padding: 16 }}>
                <h2>Rad je predat</h2>
                <p>{polaganje.predmet} – {polaganje.nazivZadatka}</p>
                <p>Vreme predaje: {new Date(predaja.vreme).toLocaleString('sr-RS')}</p>
                <p>Predaja broj {predaja.redniBroj}</p>
            </div>
        )
    }
    const krajIzrade = new Date(polaganje.krajIzrade).toLocaleTimeString('sr-RS', { timeStyle: 'short' })

    return (
        <div style={{ padding: '4px 16px', textAlign: 'left' }}>
            {/* gornja traka: levo naslov i predaja, desno vreme */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                    <h2 style={{ margin: '0 0 4px' }}>
                        {polaganje.predmet} – {polaganje.nazivZadatka} (grupa {polaganje.nazivGrupe})
                    </h2>
                    {folder && (
                        <div>
                            <button onClick={predaj} disabled={radi || nesacuvano}>
                                {radi ? 'Predajem...' : 'Predaj rad'}
                            </button>
                            {porukaSlanja && <span style={{ marginLeft: 12 }}>{porukaSlanja}</span>}
                        </div>
                    )}
                </div>
                <div style={{ width: 240 }}>
                    <div>Kraj izrade: {krajIzrade}</div>
                    <Tajmer terminId={polaganje.terminId} onIstek={naIstek} />
                </div>
            </div>

            {!folder && !postojeciFolder && (
                <button onClick={preuzmiZadatak} disabled={radi}>
                    {radi ? 'Preuzimam...' : 'Preuzmi zadatak'}
                </button>
            )}

            {!folder && postojeciFolder && (
                <div>
                    <p>Na ovom računaru već postoji započet rad. Šta želiš da otvoriš?</p>
                    <button onClick={() => setFolder(postojeciFolder)} disabled={radi}>
                        Nastavi rad sa ovog računara
                    </button>
                    <button onClick={uzmiVerzijuSaServera} disabled={radi}>
                        Preuzmi poslednju verziju sa servera
                    </button>
                </div>
            )}

            {greska && <p style={{ color: 'red' }}>{greska}</p>}

            {/* donji red: levo editor, desno TODO */}
            {folder && (
                <div inert={isteklo} style={{ display: 'flex', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <CodeEditor
                            folder={folder}
                            oznake={todo}
                            skokNa={skokNa}
                            onIzmena={naIzmenu}
                            visina="calc(100vh - 130px)"
                        />
                    </div>
                    <div style={{ width: 240 }}>
                        <TodoPanel oznake={todo} onSkok={(o) => setSkokNa({ ...o })} />
                    </div>
                </div>
            )}
        </div>
    )
}

export default StudentPocetna