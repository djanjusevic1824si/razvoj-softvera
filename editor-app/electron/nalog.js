export function procitajNalog(korisnickoIme) {
    const delovi = korisnickoIme.toLowerCase().match(/^([a-z])([a-z]+?)(\d{1,4})(\d{2})([a-z]{1,3})$/)
    if (!delovi) return null

    const [, inicijal, prezime, broj, godina, smer] = delovi
    return {
        inicijal: inicijal.toUpperCase(),
        prezime: prezime[0].toUpperCase() + prezime.slice(1),
        broj: Number(broj),
        godinaUpisa: 2000 + Number(godina),
        smer: smer.toUpperCase()
    }
}