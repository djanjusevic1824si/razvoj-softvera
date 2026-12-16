import {useState} from 'react'

function Cvor({ stavka, nivo, izabranaPutanja, onIzbor }) {
    const [otvoren, setOtvoren] = useState(false)
    const stil = { paddingLeft: nivo * 16, cursor: 'pointer', whiteSpace: 'nowrap'}

    if (stavka.tip === 'folder'){
        return (
            <div>
                <div style={stil} onClick={() => setOtvoren(!otvoren)}>
                    {otvoren ? '▾' : '▸'} {stavka.ime}
                </div>
                {otvoren && stavka.deca.map((dete) => (
                    <Cvor
                        key={dete.putanja}
                        stavka={dete}
                        nivo={nivo + 1}
                        izabranaPutanja={izabranaPutanja}
                        onIzbor={onIzbor}
                    />
                ))}
            </div>
        )
    }

    const izabran = stavka.putanja === izabranaPutanja
    return (
        <div
            style={{...stil, paddingLeft: nivo * 16 + 14, fontWeight: izabran ? 'bold' : 'normal'}}
            onClick={() => onIzbor(stavka)}
        >
            {stavka.ime}
        </div>
    )
}

function StabloFajlova({ stavke, izabranaPutanja, onIzbor }) {
    return (
        <div>
            {
                stavke.map((s) => (
                    <Cvor
                        key={s.putanja}
                        stavka={s}
                        nivo={0}
                        izabranaPutanja={izabranaPutanja}
                        onIzbor={onIzbor}
                    />
                ))
            }
        </div>
    )
}

export default StabloFajlova