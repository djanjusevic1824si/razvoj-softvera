import { useState } from 'react'
import { saveAuth } from '../api/client'
import { login } from '../api/endpoints'

export default function LoginPage({ onLogin, poruka }) {
  const [email, setEmail] = useState('')
  const [lozinka, setLozinka] = useState('')
  const [greska, setGreska] = useState('')
  const [salje, setSalje] = useState(false)

  const posalji = async (e) => {
    e.preventDefault()
    setGreska('')
    setSalje(true)
    try {
      const res = await login(email.trim(), lozinka)
      if (res.uloga !== 'NASTAVNIK') {
        setGreska('Monitoring je dostupan samo nastavnicima.')
        return
      }
      const auth = {
        accessToken: res.accessToken,
        tokenType: res.tokenType,
        korisnikId: res.korisnikId,
        uloga: res.uloga,
        email: email.trim(),
        expiresAt: Date.now() + (res.expiresIn ?? 3600) * 1000,
      }
      saveAuth(auth)
      onLogin(auth)
    } catch (err) {
      setGreska(
        err.status === 401 || err.status === 400
          ? 'Pogrešan email ili lozinka.'
          : err.message,
      )
    } finally {
      setSalje(false)
    }
  }

  return (
    <div className="login">
      <form className="login__card" onSubmit={posalji}>
        <div className="login__logo">RAF</div>
        <h1>Monitoring ispita</h1>
        <p className="muted">Prijava za nastavnike</p>

        {poruka && <div className="alert alert--info">{poruka}</div>}
        {greska && <div className="alert alert--error">{greska}</div>}

        <label>
          Email
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nastavnik1@example.com"
            required
          />
        </label>
        <label>
          Lozinka
          <input
            type="password"
            autoComplete="current-password"
            value={lozinka}
            onChange={(e) => setLozinka(e.target.value)}
            required
          />
        </label>
        <button className="btn btn--primary" disabled={salje}>
          {salje ? 'Prijavljivanje…' : 'Prijavi se'}
        </button>
      </form>
    </div>
  )
}
