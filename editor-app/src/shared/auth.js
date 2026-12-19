export function sacuvajToken(token) {
    localStorage.setItem('token', token)
}

export function obrisiToken() {
    localStorage.removeItem('token')
}

export function procitajKorisnika() {
    const token = localStorage.getItem('token')
    if (!token) return null

    const payloadTekst = token.
    split('.')[1].
    replace(/-/g, '+').
    replace(/_/g, '/')
    const payload = JSON.parse(atob(payloadTekst))

    if (payload.exp * 1000 < Date.now()) {
        obrisiToken()
        return null
    }
    return { uloga: payload.uloga, korisnikId: payload.korisnikId }
}