
const SLOVA = 'A-Za-zČĆŽŠĐčćžšđ'
const PROGRAM = `[${SLOVA}][${SLOVA}0-9]*`
const GODINA = '(\\d{2}|\\d{4})\\b'
const FORMATI = [
    new RegExp(`^(${PROGRAM})\\s*[,;\\t]\\s*(\\d+)\\s*[,;\\t]\\s*${GODINA}`),
    new RegExp(`^(${PROGRAM})\\s+(\\d+)\\s*\\/\\s*${GODINA}`),
    new RegExp(`^(${PROGRAM})\\s+(\\d+)\\s+${GODINA}`),
    new RegExp(`^([${SLOVA}]+)(\\d+)\\s*\\/\\s*${GODINA}`),
]

export function parsirajSpisak(tekst) {
    const stavke = []
    const greske = []
    const vidjeno = new Set()

    tekst.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((red, i) => {
        const r = red.trim().replace(/^"|"$/g, '')
        if (!r) return

        const m = FORMATI.map((f) => r.match(f)).find(Boolean)
        if (!m) {
            if (i > 0) greske.push(`Red ${i + 1}: "${r}" nije u formatu program,broj,godina`)
            return
        }

        const godina = Number(m[3].length === 2 ? '20' + m[3] : m[3])
        const stavka = { program: m[1].toUpperCase(), broj: Number(m[2]), godinaUpisa: godina }
        const kljuc = `${stavka.program} ${stavka.broj}/${stavka.godinaUpisa}`
        if (vidjeno.has(kljuc)) return
        vidjeno.add(kljuc)
        stavke.push(stavka)
    })

    return { stavke, greske }
}
