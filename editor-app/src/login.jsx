import {useState} from "react";
import { sacuvajToken, procitajKorisnika } from './shared/auth.js'
import { api } from "./shared/api.js";


function Login({onUspeh}) {
    const [email, setEmail] = useState('')
    const [lozinka, setLozinka] = useState('')
    const [greska, setGreska] = useState('')


    async function prijaviSe(e) {
        e.preventDefault()
        setGreska('')
        try {
            const odgovor = await api('/auth/login', {
                method: 'POST',
                body: JSON.stringify({email, lozinka})
            })
            sacuvajToken(odgovor.accessToken)
            onUspeh(procitajKorisnika())
        } catch (err){
            setGreska(err.message)
        }
    }


    return (
        <form onSubmit={prijaviSe}>
            <h2>Prijava</h2>
            <input type="email" placeholder="Email" value={email}
                   onChange={(e) => setEmail(e.target.value)}/>
            <input type="password" placeholder="Lozinka" value={lozinka}
                   onChange={(e) => setLozinka(e.target.value)}/>
            <button type="submit">Prijavi se</button>
            {greska && <p style={{color: 'red'}}>{greska}</p>}
        </form>
    )
}

export default Login
