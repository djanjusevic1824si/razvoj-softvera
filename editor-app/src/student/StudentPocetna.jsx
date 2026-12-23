import { useState } from 'react'
import PrijavaNaPolaganje from './PrijavaNaPolaganje.jsx'
import CodeEditor from "../shared/CodeEditor.jsx";
import { api } from "../shared/api.js"
import MojiRadovi from './MojiRadovi.jsx'

function StudentPocetna() {
    const [prikaz, setPrikaz] = useState('prijava')
    const [polaganje, setPolaganje] = useState(null)
    const [folder, setFolder] = useState(null)
    const [nesacuvano, setNesacuvano] = useState(false)
    const [predaja, setPredaja] = useState(null)
    const [greska, setGreska] = useState('')
    const[radi, setRadi] = useState(false)

    async function preuzmiZadatak() {
        setGreska('')
        setRadi(true)
        try {
            const cilj = await window.sistem.napraviRadniFolder('rad-' + polaganje.radId)
            const postojece = await window.sistem.citajStablo(cilj)
            if (postojece.length === 0){
                const zip = await api('/polaganje/' + polaganje.radId + '/projekat', { kaoBajtove: true})
                await window.sistem.raspakujZip(zip, cilj)
            }
            setFolder(cilj)
        } catch (err){
            setGreska(err.message)
        } finally {
            setRadi(false)
        }
    }

    async function predaj(){
        if (!window.confirm('Da li sigurno zelite da predate rad?')) return
        setGreska('')
        setRadi(true)
        try {
            const bajtovi = await window.sistem.spakujZip(folder)
            const forma = new FormData()
            forma.append('tipPredaje', 'KONACNA')
            forma.append('fajl', new Blob([bajtovi], { type: 'application/zip' }), 'resenje.zip')

            const odgovor = await api('/polaganje/' + polaganje.radId + '/predaja', {
                method: 'POST',
                body: forma
            })
            setPredaja(odgovor)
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

    return (
        <div style={{ padding: 16 }}>
            <h2>{polaganje.predmet} – {polaganje.nazivZadatka}</h2>
            <p>Grupa {polaganje.nazivGrupe}, rad #{polaganje.radId}</p>
            <p>Kraj izrade: {new Date(polaganje.krajIzrade).toLocaleString('sr-RS')}</p>

            {!folder && (
                <button onClick={preuzmiZadatak} disabled={radi}>
                    {radi ? 'Preuzimam...' : 'Preuzmi zadatak'}
                </button>
            )}

            {folder && (
                <div style={{ marginBottom: 8 }}>
                    <button onClick={predaj} disabled={radi || nesacuvano}>
                        {radi ? 'Predajem...' : 'Predaj rad'}
                    </button>
                    {nesacuvano && <span> Sačuvaj izmene (Ctrl+S) pre predaje.</span>}
                </div>
            )}

            {greska && <p style={{ color: 'red' }}>{greska}</p>}

            {folder && <CodeEditor folder={folder} onIzmena={setNesacuvano} />}
        </div>
    )
}

export default StudentPocetna