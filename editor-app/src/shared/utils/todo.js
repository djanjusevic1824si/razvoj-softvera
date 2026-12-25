const TODO = /\bTODO\b[\s:–-]*(.*)/


export function komentariULiniji(linija, uBloku = false) {
    const delovi = []
    let pocetakBloka = uBloku ? 0 : -1
    let navodnik = null
    let i = 0

    while (i < linija.length) {
        const c = linija[i]
        const sledeci = linija[i + 1]

        if (pocetakBloka >= 0) {
            if (c === '*' && sledeci === '/') {
                delovi.push(linija.slice(pocetakBloka, i))
                pocetakBloka = -1
                i += 2
            } else {
                i++
            }
            continue
        }

        if (navodnik) {
            if (c === '\\') {
                i += 2;
                continue
            }
            if (c === navodnik) navodnik = null
            i++
            continue
        }

        if (c === '"' || c === "'" || c === '`') {
            navodnik = c;
            i++;
            continue
        }
        if (c === '/' && sledeci === '*') {
            pocetakBloka = i + 2;
            i += 2;
            continue
        }
        if (c === '/' && sledeci === '/') {
            delovi.push(linija.slice(i + 2));
            return {delovi, uBloku: false}
        }
        if (c === '#') {
            delovi.push(linija.slice(i + 1));
            return {delovi, uBloku: false}
        }
        i++
    }

    if (pocetakBloka >= 0) delovi.push(linija.slice(pocetakBloka))
    return {delovi, uBloku: pocetakBloka >= 0}
}

export function findTodos(fajlovi) {
    const rezultat = []
    for (const {putanja, sadrzaj} of fajlovi) {
        let uBloku = false
        sadrzaj.split(/\r?\n/).forEach((linija, indeks) => {
            const komentar = komentariULiniji(linija, uBloku)
            uBloku = komentar.uBloku
            for (const deo of komentar.delovi) {
                const m = deo.match(TODO)
                if (m) {
                    const opis = m[1].replace(/\*+\/?\s*$/, '').trim()
                    rezultat.push({putanja, linija: indeks + 1, tekst: opis ? 'TODO: ' + opis : 'TODO', vrsta: 'todo'})
                    break
                }
            }
        })
    }
    return rezultat
}