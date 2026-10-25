// Martin Raček, xracekm00

import '../css/PomodoroPage.css'

export default function PomodoroPage() {
    /*Temporary state switching, [idle, focus, break]*/
    const phase: string="idle";

    const categories = [{id: "1", name: "ISA", colorHex: "#7A3EF0"},
                        {id: "2", name: "IIS", colorHex: "#E85D75"},
                        {id: "3", name: "ITU", colorHex: "#38BFA7"},
                        {id: "4", name: "IMS", colorHex: "#131429"},
                        {id: "5", name: "IMP", colorHex: "#c1a506"},
                        {id: "6", name: "", colorHex: "#182B30"},
                        {id: "7", name: "", colorHex: "#182B30"},
                        {id: "8", name: "", colorHex: "#182B30"},
                        {id: "9", name: "", colorHex: "#182B30"}
    ]

    return (
        <div className='pomodoro-page'>
            <main className='timer-area'>
                <div className={'timer-ring ring-${phase}'}>
                    <div className='focus-time'>
                        <span className='label-focus'>Focus</span>
                        <span className='time-focus'>50:00</span>
                    </div >
                    <div className='break-time'>
                        <span className='label-break'>Break</span>
                        <span className='time-break'>10:00</span>
                    </div>
                    {phase === "focus" && (
                        <div className='session-controls'>
                            <button>Pause</button>
                            <button>Break</button>
                        </div>
                    )}
                    {phase === "break" && (
                        <div className='session-controls'>
                            <button>Continue</button>
                        </div>
                    )}
                </div>

                {phase === "idle" && <button className='btn-primary'>Start</button>}
            </main>

            {phase !== "focus" && <aside className='side-panel'>
                <section>
                    <h2 style={{
                        fontWeight: 'bold', 
                        fontSize: '2.5rem', 
                        textAlign: 'center',
                        marginBottom: '2rem'
                        }}>Settings</h2>
                    <div className='settings-row'>
                        <span style={{
                            fontSize: '2rem',
                            fontWeight: 'bold'}}>Study: </span>
                        <input type="text" className='settings-input'/>
                    </div>
                    
                    <div className='settings-row'>
                        <span style={{
                            fontSize: '2rem',
                            fontWeight: 'bold'}}>Break: </span>
                        <input type="text" className='settings-input'/>
                    </div>
                </section>

                <section>
                    <h2 style={{
                        fontWeight: 'bold', 
                        fontSize: '2.5rem', 
                        textAlign: 'center',
                        marginBottom: '2rem'
                        }}>Time Spent</h2>
                    <h3 style={{
                        fontStyle: 'italic',
                        fontSize: 'rem', 
                        textAlign: 'left',
                        marginBottom: '1rem'
                        }}>Stats</h3>

                    <div className='stats-row'>
                        <div className='stat-item'>
                            <span className='stats-label'>ISA</span>
                            <div className='histogram' style={{
                            width: '30%',
                            borderRadius: '5px',
                            backgroundColor: '#2ea44f',
                            textAlign: 'right',
                            }}>1h</div>
                        </div>
                        <div className='stat-item'>
                            <span className='stats-label'>ISA</span>
                            <div className='histogram' style={{
                            width: '50%',
                            borderRadius: '5px',
                            backgroundColor: '#2ea44f',
                            textAlign: 'right',
                            }}>1h</div>
                        </div>
                        <div className='stat-item'>
                            <span className='stats-label'>ISA</span>
                            <div className='histogram' style={{
                            width: '20%',
                            borderRadius: '5px',
                            backgroundColor: '#2ea44f',
                            textAlign: 'right',
                            }}>1h</div>
                        </div>
                    </div>
                </section>

                <section>
                    <h2 style={{
                        fontWeight: 'bold', 
                        fontSize: '2.5rem', 
                        textAlign: 'center',
                        marginBottom: '2rem'
                        }}>Assign Time</h2>
                    <h3 style={{
                        fontStyle: 'italic',
                        fontSize: 'rem', 
                        textAlign: 'left',
                        marginBottom: '1rem'
                        }}>Categories</h3>
                    <input type="text" className='category-search' placeholder='Srarch category'/>
                    <div className='category-list'>
                        {categories.map(category => (
                            <button key={category.id} className='category-row' style={{
                                backgroundColor: category.colorHex
                            }}>{category.name}</button>
                        ))}
                        <button className='category-row category-add'>+</button>
                    </div>
                </section>

            </aside>}
        </div>
    );
}