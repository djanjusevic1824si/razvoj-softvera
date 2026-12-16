import { useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router'
import Login from './Login.jsx'
import StudentPocetna from './student/StudentPocetna.jsx'
import NastavnikPocetna from './nastavnik/NastavnikPocetna.jsx'
import { procitajKorisnika, obrisiToken } from './shared/auth.js'

function App() {
    const [korisnik, setKorisnik] = useState(() => procitajKorisnika())

    function odjaviSe() {
        obrisiToken()
        setKorisnik(null)
    }

    if (!korisnik) {
        return <Login onUspeh={setKorisnik} />
    }

    const pocetna = korisnik.uloga === 'STUDENT' ? '/student' : '/nastavnik'

    return (
        <HashRouter>
            <header>
                <span>Ulogovan kao {korisnik.uloga}</span>
                <button onClick={odjaviSe}>Odjava</button>
            </header>

            <Routes>
                {korisnik.uloga === 'STUDENT' && (
                    <Route path="/student/*" element={<StudentPocetna />} />
                )}
                {korisnik.uloga === 'NASTAVNIK' && (
                    <Route path="/nastavnik/*" element={<NastavnikPocetna />} />
                )}
                <Route path="*" element={<Navigate to={pocetna} replace />} />
            </Routes>
        </HashRouter>
    )
}

export default App