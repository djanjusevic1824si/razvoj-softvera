import { findTodos } from '../shared/utils/todo.js'

const TEKST = /\.(java|js|jsx|ts|tsx|py|c|h|cpp|hpp|cs|go|kt|sql|html|css|xml|ya?ml|properties|sh|md|txt)$/i

function sviFajlovi(stavke) {
    return stavke.flatMap((s) => (s.tip === 'folder' ? sviFajlovi(s.deca) : [s]))
}

export async function citajTodo(folder) {
    const stablo = await window.sistem.citajStablo(folder)
    const fajlovi = []
    for (const f of sviFajlovi(stablo)) {
        if (TEKST.test(f.ime)) {
            fajlovi.push({ putanja: f.putanja, sadrzaj: await window.sistem.citajFajl(f.putanja) })
        }
    }
    return findTodos(fajlovi)
}