import { api } from '../shared/api.js'
import { obrisiToken } from '../shared/auth.js'

const BASE_URL = 'http://localhost:8080/api'

export const PRAZAN_IZBOR = { predmetId: '', rokId: '', ispitId: null, terminId: '', grupaId: '' }

async function zahtev(putanja, opcije = {}) {
    const token = localStorage.getItem('token')
    const headers = {}
    if (token) headers.Authorization = 'Bearer ' + token

    let odgovor
    try {
        odgovor = await fetch(BASE_URL + putanja, { ...opcije, headers })
    } catch {
        throw new Error('Server nije dostupan')
    }

    if (odgovor.status === 401 && token) {
        obrisiToken()
        window.location.reload()
    }
    if (!odgovor.ok) {
        const greska = await odgovor.json().catch(() => ({}))
        throw new Error(greska.detail || 'Greska ' + odgovor.status)
    }
    return odgovor
}

export async function sadrzaj(putanja) {
    const rez = await api(putanja)
    return Array.isArray(rez) ? rez : (rez?.content ?? [])
}

export async function posaljiFormu(putanja, forma) {
    const odgovor = await zahtev(putanja, { method: 'POST', body: forma })
    return odgovor.json()
}

export async function preuzmiBajtove(putanja) {
    const odgovor = await zahtev(putanja)
    return new Uint8Array(await odgovor.arrayBuffer())
}

export function upitZaResenja(izbor, dodatno = {}) {
    const parametri = new URLSearchParams()
    const sve = { terminId: izbor.terminId, grupaId: izbor.grupaId, ...dodatno }
    for (const [kljuc, vrednost] of Object.entries(sve)) {
        if (vrednost !== '' && vrednost !== null && vrednost !== undefined) {
            parametri.set(kljuc, String(vrednost).trim())
        }
    }
    const upit = parametri.toString()
    return `/ispiti/${izbor.ispitId}/resenja${upit ? '?' + upit : ''}`
}

export function relativnaPutanja(koren, puna) {
    return puna.slice(koren.length).replace(/^[\\/]+/, '').replaceAll('\\', '/')
}

export function punaPutanja(koren, relativna) {
    const sep = koren.includes('\\') ? '\\' : '/'
    return koren + sep + relativna.split('/').join(sep)
}

export function bezbednoIme(tekst) {
    return String(tekst).replace(/[\\/:*?"<>|]/g, '_').trim()
}

export function formatVreme(iso) {
    return iso ? new Date(iso).toLocaleString('sr-RS') : ''
}
