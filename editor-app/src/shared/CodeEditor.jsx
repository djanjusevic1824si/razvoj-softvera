import { useEffect, useRef, useState } from "react";
import * as monaco from 'monaco-editor'
import Editor from "@monaco-editor/react";
import './monacoPodesavanja.js'
import './CodeEditor.css'
import StabloFajlova from "./StabloFajlova.jsx";


function jezikZaFajl(ime) {
    if (ime.endsWith('.java')) return 'java'
    if (ime.endsWith('.js') || ime.endsWith('.jsx')) return 'javascript'
    if (ime.endsWith('.py')) return 'python'
    if (ime.endsWith('.xml')) return 'xml'
    if (ime.endsWith('.json')) return 'json'
    if (ime.endsWith('.md')) return 'markdown'
    return 'plaintext'
}


function CodeEditor({ folder, readOnly = false, oznake = [], onKlikNaLiniju, skokNa, onIzmena, visina = 600 }) {
    const [stablo, setStablo] = useState([])
    const [izabran, setIzabran] = useState(null)
    const [sadrzaj, setSadrzaj] = useState('')
    const [izmenjen, setIzmenjen] = useState(false)
    const [editor, setEditor] = useState(null)
    const [cekaSkok, setCekaSkok] = useState(null)
    const najnovijiTekst = useRef('')

    useEffect(() => {
        async function ucitajStablo(){
            setStablo(await window.sistem.citajStablo(folder))
        }
        ucitajStablo()
    }, [folder])

    useEffect(() => {
        if (!editor || !izabran) return
        const dekoracije = oznake
            .filter((o) => o.putanja === izabran.putanja)
            .map((o) => ({
                range: new monaco.Range(o.linija, 1, o.linija, 1),
                options: {
                    isWholeLine: true,
                    className: 'linija-' + o.vrsta,
                    glyphMarginClassName: 'glif-' + o.vrsta,
                    hoverMessage: { value: o.tekst },
                    glyphMarginHoverMessage: { value: o.tekst }
                }
            }))
        const kolekcija = editor.createDecorationsCollection(dekoracije)
        return () => kolekcija.clear()
    }, [editor, oznake, izabran]);

    useEffect(() => {
        if (!editor || !izabran || !onKlikNaLiniju) return
        const tipovi = monaco.editor.MouseTargetType
        const slusalac = editor.onMouseDown((e) => {
            const tip = e.target.type
            if (tip === tipovi.GUTTER_GLYPH_MARGIN || tip === tipovi.GUTTER_LINE_NUMBERS) {
                onKlikNaLiniju(izabran.putanja, e.target.position.lineNumber)
            }
        })
        return () => slusalac.dispose()
    }, [editor, izabran, onKlikNaLiniju]);

    useEffect(() => {
        if (onIzmena) onIzmena(izmenjen)
    }, [izmenjen, onIzmena])

    useEffect(() => {
        if (!skokNa) return
        if (izabran?.putanja !== skokNa.putanja) {
            otvoriFajl({ ime: skokNa.putanja.split(/[\\/]/).pop(), putanja: skokNa.putanja, tip: 'fajl' })
        }
        setCekaSkok(skokNa)
    }, [skokNa])

    useEffect(() => {
        if (!editor || !cekaSkok || izabran?.putanja !== cekaSkok.putanja) return
        editor.revealLineInCenter(cekaSkok.linija)
        editor.setPosition({ lineNumber: cekaSkok.linija, column: 1 })
        editor.focus()
        setCekaSkok(null)
    }, [editor, cekaSkok, izabran, sadrzaj])

    async function sacuvaj() {
        if (readOnly || !izabran || !izmenjen) return
        await window.sistem.pisiFajl(izabran.putanja, sadrzaj)
        if (najnovijiTekst.current === sadrzaj) setIzmenjen(false)
    }

    useEffect(() => {
        if (!izmenjen || readOnly) return
        const odbrojavanje = setTimeout(sacuvaj, 2000)
        return () => clearTimeout(odbrojavanje)
    }, [sadrzaj, izmenjen, readOnly])

    async function otvoriFajl(fajl) {
        await sacuvaj()
        const tekst = await window.sistem.citajFajl(fajl.putanja)
        najnovijiTekst.current = tekst
        setSadrzaj(tekst)
        setIzabran(fajl)
        setIzmenjen(false)
    }

    function promena(noviTekst){
        najnovijiTekst.current = noviTekst
        setSadrzaj(noviTekst)
        setIzmenjen(true)
    }

    function tastatura(e){
        if (e.ctrlKey && e.key.toLowerCase() === 's'){
            e.preventDefault()
            sacuvaj()
        }
    }

    return (
        <div onKeyDown={tastatura} style={{display:'flex', height: visina, border: '1px solid #ccc'}}>
            <div style={{width: 250, overflow: 'auto', borderRight: '1px solid #ccc', padding: 8}}>
                <StabloFajlova
                    stavke={stablo}
                    izabranaPutanja={izabran?.putanja}
                    onIzbor={otvoriFajl}
                />
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column'}}>
                {izabran ? (
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px', borderBottom: '1px solid #ccc' }}>
                            <span>{izabran.ime}</span>
                            {readOnly && <span>Samo za čitanje</span>}
                        </div>
                        <div style={{ flex: 1, minHeight: 0 }}>
                            <Editor
                                height="100%"
                                theme="vs-dark"
                                language={jezikZaFajl(izabran.ime)}
                                key={izabran.putanja}
                                defaultValue={sadrzaj}
                                onChange={promena}
                                onMount={(ed) => setEditor(ed)}
                                options={{ readOnly, glyphMargin: true }}
                            />
                        </div>
                    </>
                ) : (
                    <p style={{ padding: 16 }}>Izaberi fajl sa leve strane.</p>
                )
                }
            </div>
        </div>
    )
}

export default CodeEditor