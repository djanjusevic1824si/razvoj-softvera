import { useEffect, useState } from 'react'
import { api } from '../shared/api.js'

function dveCifre(broj) {
    return String(broj).padStart(2, '0')
}

function Tajmer({ terminId, onIstek }) {
    const [kraj, setKraj] = useState(null)
    const [preostalo, setPreostalo] = useState(null)

    // 1) na svaki minut pitaj server koliko je ostalo
    useEffect(() => {
        async function uskladiSaServerom() {
            try {
                const v = await api('/termini/' + terminId + '/vreme')
                const doKraja = new Date(v.krajIzrade) - new Date(v.serverVreme)
                setKraj(performance.now() + doKraja)
            } catch {
                // server nije dostupan: nastavljamo po poslednjem poznatom vremenu
            }
        }
        uskladiSaServerom()
        const sat = setInterval(uskladiSaServerom, 60 * 1000)
        return () => clearInterval(sat)
    }, [terminId])

    // 2) svake sekunde izračunaj i prikaži preostalo vreme
    useEffect(() => {
        if (kraj === null) return
        function otkucaj() {
            const ostalo = Math.max(0, Math.ceil((kraj - performance.now()) / 1000))
            setPreostalo(ostalo)
            if (ostalo === 0) onIstek()
        }
        otkucaj()
        const sat = setInterval(otkucaj, 1000)
        return () => clearInterval(sat)
    }, [kraj, onIstek])

    if (preostalo === null) return null

    const sati = Math.floor(preostalo / 3600)
    const minuti = Math.floor((preostalo % 3600) / 60)
    const sekunde = preostalo % 60
    const boja = preostalo <= 5 * 60 ? 'red' : preostalo <= 10 * 60 ? 'darkorange' : 'inherit'

    return (
        <p style={{ color: boja, fontWeight: 'bold', margin: '4px 0' }}>
            Preostalo vreme: {dveCifre(sati)}:{dveCifre(minuti)}:{dveCifre(sekunde)}
        </p>
    )
}

export default Tajmer