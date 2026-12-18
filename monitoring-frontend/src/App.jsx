import { useEffect, useState } from 'react'
import { clearAuth, loadAuth, setUnauthorizedHandler } from './api/client'
import LoginPage from './components/LoginPage'
import MonitoringPage from './components/MonitoringPage'

export default function App() {
  const [auth, setAuth] = useState(() => loadAuth())
  const [poruka, setPoruka] = useState('')

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAuth(null)
      setPoruka('Sesija je istekla, prijavite se ponovo.')
    })
  }, [])

  const odjava = () => {
    clearAuth()
    setAuth(null)
    setPoruka('')
  }

  if (!auth) {
    return (
      <LoginPage
        poruka={poruka}
        onLogin={(a) => {
          setPoruka('')
          setAuth(a)
        }}
      />
    )
  }
  return <MonitoringPage auth={auth} onLogout={odjava} />
}
