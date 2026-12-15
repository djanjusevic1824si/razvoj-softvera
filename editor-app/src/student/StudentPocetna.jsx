import { useState } from 'react'

function StudentPocetna() {
    const [folder, setFolder] = useState(null)
    const [stablo, setStablo] = useState([])

    async function otvoriFolder() {
        const izabran = await window.sistem.izaberiFolder()
        if (!izabran) return
        setFolder(izabran)
        setStablo(await window.sistem.citajStablo(izabran))
    }

    return (
        <div>
            <h2>Studentski deo</h2>
            <button onClick={otvoriFolder}>Otvori folder</button>
            {folder && <p>{folder}</p>}
            <pre>{JSON.stringify(stablo, null, 2)}</pre>
        </div>
    )
}

export default StudentPocetna