import { obrisiToken } from "./auth.js";

const BASE_URL = 'http://localhost:8080/api'

export async function api(putanja, opcije = {}){
    const token = localStorage.getItem('token')

    const headers = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = 'Bearer ' + token

    let odgovor
    try {
        odgovor = await fetch(BASE_URL + putanja, { ...opcije, headers})
    }
    catch {
        throw new Error("Server nije dostupan")
    }

    if (odgovor.status === 401 && token){
        obrisiToken()
        window.location.reload()
    }

    if (!odgovor.ok){
        const greska = await odgovor.json().catch(() => ({}))
        throw new Error(greska.detail || "Greska " + odgovor.status)
    }

    if (odgovor.status === 204) return null
    return odgovor.json()
}