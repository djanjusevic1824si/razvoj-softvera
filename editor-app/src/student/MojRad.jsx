import { useEffect, useMemo, useState } from 'react'
import { api } from '../shared/api.js'
import CodeEditor from '../shared/CodeEditor.jsx'
import { punaPutanja } from '../nastavnik/nastavnikApi.js'

function MojRad({ rad, onNazad }) {
    const [folder, setFolder] = useState(null)
    const [komentari, setKomentari] = useState([])
    const [skokNa, setSkokNa] = useState(null)
    const [greska, setGreska] = useState('')

    useEffect(() => {
        async function ucitaj() {
            try {
                const zip = await api('/polaganje/' + rad.radId + '/moje-resenje', { kaoBajtove: true })
                const cilj = await window.sistem.napraviRadniFolder('moj-rad-' + rad.radId)
                await window.sistem.raspakujZip(zip, cilj)

                const strana = await api('/komentari/moji?size=1000')
                setKomentari(strana.content.filter((k) => k.radId === rad.radId))
                setFolder(cilj)
            } catch (err) {
                setGreska(err.message)
            }
        }
        ucitaj()
    }, [rad.radId])

    const oznake = useMemo(() => {
        const lista = []
        for (const k of komentari) {
            for (let linija = k.linijaOd; linija <= k.linijaDo; linija++) {
                lista.push({
                    putanja: punaPutanja(folder, k.putanjaFajla),
                    linija,
                    tekst: k.tekst,
                    vrsta: 'komentar'
                })
            }
        }
        return lista
    }, [komentari, folder])

    return (
        <div style={{ padding: 16, textAlign: 'left' }}>
            <button onClick={onNazad}>← Nazad</button>
            <h2>{rad.predmet} – {rad.nazivZadatka}</h2>
            <p>Poeni: {rad.poeni ?? 'Nije ocenjeno'}</p>

            {greska && <p style={{ color: 'red' }}>{greska}</p>}
            {!folder && !greska && <p>Učitavam rad...</p>}

            {folder && (
                <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <CodeEditor folder={folder} readOnly oznake={oznake} skokNa={skokNa} />
                    </div>

                    <div style={{ width: 260 }}>
                        <h3>Komentari ({komentari.length})</h3>
                        {komentari.map((k) => (
                            <div key={k.id} style={{ marginBottom: 12 }}>
                                <button onClick={() => setSkokNa({
                                    putanja: punaPutanja(folder, k.putanjaFajla),
                                    linija: k.linijaOd
                                })}>
                                    {k.putanjaFajla.split('/').pop()}, linija {k.linijaOd}
                                </button>
                                <div>{k.tekst}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default MojRad