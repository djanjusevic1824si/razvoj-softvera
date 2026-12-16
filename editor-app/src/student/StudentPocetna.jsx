import { useState } from 'react'
import CodeEditor from '../shared/CodeEditor.jsx'

function StudentPocetna() {
    const [folder, setFolder] = useState(null)
    const [samoCitanje, setSamoCitanje] = useState(false)
    const [oznake, setOznake] = useState([])

    async function otvoriFolder() {
        const izabran = await window.sistem.izaberiFolder()
        if (izabran) setFolder(izabran)
    }
    async function probaZipa() {
        const bajtovi = await window.sistem.spakujZip(folder)
        const cilj = await window.sistem.napraviRadniFolder('proba')
        await window.sistem.raspakujZip(bajtovi, cilj)
        setFolder(cilj)
    }


    function klikNaLiniju(putanja, linija) {
        setOznake((stare) => {
            const postoji = stare.some((o) => o.putanja === putanja && o.linija === linija)
            if (postoji) {
                return stare.filter((o) => !(o.putanja === putanja && o.linija === linija))
            }
            return [...stare, { putanja, linija, tekst: 'Komentar na liniji ' + linija, vrsta: 'komentar' }]
        })
    }

    return (
        <div>
            <h2>Studentski deo</h2>
            <button onClick={otvoriFolder}>Otvori folder</button>
            {folder && <button onClick={probaZipa}>Proba zipa</button>}
            <label>
                <input
                    type="checkbox"
                    checked={samoCitanje}
                    onChange={(e) => setSamoCitanje(e.target.checked)}
                />
                samo za čitanje
            </label>
            {folder && <p>{folder}</p>}
            {folder && (
                <CodeEditor
                    folder={folder}
                    readOnly={samoCitanje}
                    oznake={oznake}
                    onKlikNaLiniju={klikNaLiniju}
                />
            )}
        </div>
    )
}

export default StudentPocetna