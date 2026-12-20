import { NavLink, Navigate, Route, Routes } from 'react-router'
import NoviZadatak from './NoviZadatak.jsx'
import SpisakStudenata from './SpisakStudenata.jsx'
import PreuzimanjeResenja from './PreuzimanjeResenja.jsx'
import PregledResenja from './PregledResenja.jsx'
import './nastavnik.css'

function NastavnikPocetna() {
    return (
        <div>
            <nav className="nastavnik-meni">
                <NavLink to="/nastavnik/zadatak">Novi zadatak</NavLink>
                <NavLink to="/nastavnik/spisak">Spisak studenata</NavLink>
                <NavLink to="/nastavnik/preuzimanje">Preuzimanje rešenja</NavLink>
                <NavLink to="/nastavnik/pregled">Pregled i ocenjivanje</NavLink>
            </nav>

            <Routes>
                <Route index element={<Navigate to="zadatak" replace />} />
                <Route path="zadatak" element={<NoviZadatak />} />
                <Route path="spisak" element={<SpisakStudenata />} />
                <Route path="preuzimanje" element={<PreuzimanjeResenja />} />
                <Route path="pregled" element={<PregledResenja />} />
            </Routes>
        </div>
    )
}

export default NastavnikPocetna