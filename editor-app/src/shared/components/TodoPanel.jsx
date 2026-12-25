function imeFajla(putanja) {
    return putanja.split(/[\\/]/).pop()
}

function TodoPanel({oznake = [], onSkok}) {
    const todo = oznake.filter((o) => o.vrsta === 'todo')

    return (
        <div style={{borderLeft: '3px solid #2196f3', paddingLeft: 8}}>
            <strong>TODO ({todo.length})</strong>
            {todo.length === 0 ? (
                <p style={{margin: '4px 0', opacity: 0.7}}>Nema TODO oznaka.</p>
            ) : (
                <ul style={{listStyle: 'none', padding: 0, margin: '4px 0'}}>
                    {todo.map((o) => (
                        <li key={o.putanja + ':' + o.linija} style={{marginBottom: 4}}>
                            <button
                                type="button"
                                onClick={() => onSkok?.(o)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    padding: 0,
                                    cursor: 'pointer',
                                    color: '#2196f3',
                                    fontFamily: 'monospace'
                                }}
                            >
                                {imeFajla(o.putanja)}:{o.linija}
                            </button>
                            {' '}
                            <span>{o.tekst}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default TodoPanel