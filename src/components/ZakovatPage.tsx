import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'

const MAVSUMLAR = [
    { id: 'kuzgi', nom: 'Kuzgi mavsum' },
    { id: 'qishki', nom: 'Qishki mavsum' },
    { id: 'bahorgi', nom: 'Bahorgi mavsum' },
]

type Ball = {
    id: number
    team: string
    season: string
    game_no: number
    points: number
}

type ZakovatPageProps = {
    isAdmin?: boolean
}

const jami = (list: Ball[]) =>
    list.reduce((sum, r) => sum + r.points, 0)

// JAMOALARNI BALL BO'YICHA SARALASH
const saralash = (list: Ball[]) =>
    [...new Set(list.map(r => r.team))]
        .map(nom => ({
            nom,
            ballar: list.filter(r => r.team === nom),
        }))
        .sort((a, b) => jami(b.ballar) - jami(a.ballar))

function ZakovatPage({ isAdmin = false }: ZakovatPageProps) {
    const [rows, setRows] = useState<Ball[]>([])
    const [mavsum, setMavsum] = useState('kuzgi')

    const [team, setTeam] = useState('')
    const [oyin, setOyin] = useState('1')
    const [points, setPoints] = useState('')

    const [editingId, setEditingId] = useState<number | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    // MA'LUMOTLARNI YUKLASH
    async function load() {
        setLoading(true)
        setError('')

        try {
            const { data, error } = await supabase
                .from('zakovat_ballar')
                .select('*')
                .order('season')
                .order('game_no')

            if (error) throw error

            setRows((data ?? []) as Ball[])
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Ma’lumotlarni yuklashda xatolik.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        void load()
    }, [])

    // FORMNI TOZALASH
    function resetForm() {
        setTeam('')
        setOyin('1')
        setPoints('')
        setEditingId(null)
    }

    // TAHRIRLASH - FAQAT ADMIN
    function editBall(ball: Ball) {
        if (!isAdmin || saving) return

        setTeam(ball.team)
        setMavsum(ball.season)
        setOyin(String(ball.game_no))
        setPoints(String(ball.points))
        setEditingId(ball.id)

        setError('')
        setMessage('Ballni tahrirlash rejimi.')

        document
            .getElementById('zakovat-form')
            ?.scrollIntoView({ behavior: 'smooth' })
    }

    // BALL SAQLASH - FAQAT ADMIN
    async function save(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()

        if (!isAdmin || saving) return

        setError('')
        setMessage('')

        const gameNumber = Number(oyin)
        const score = Number(points)

        if (
            !team.trim() ||
            !Number.isInteger(gameNumber) ||
            gameNumber < 1 ||
            !Number.isInteger(score) ||
            score < 0 ||
            !MAVSUMLAR.some(m => m.id === mavsum)
        ) {
            setError('Barcha maydonlarni to‘g‘ri to‘ldiring.')
            return
        }

        setSaving(true)

        try {
            const payload = {
                team: team.trim(),
                season: mavsum,
                game_no: gameNumber,
                points: score,
            }

            if (editingId !== null) {
                const { error } = await supabase
                    .from('zakovat_ballar')
                    .update(payload)
                    .eq('id', editingId)

                if (error) throw error
            } else {
                const { error } = await supabase
                    .from('zakovat_ballar')
                    .upsert(payload, {
                        onConflict: 'team,season,game_no',
                    })

                if (error) throw error
            }

            resetForm()
            await load()

            setMessage(
                editingId !== null
                    ? 'Ball muvaffaqiyatli tahrirlandi!'
                    : 'Ball muvaffaqiyatli saqlandi!'
            )
        } catch (err) {
            // Supabase xatosi har doim ham Error obyekti bo'lmaydi
            setError(
                (err as { message?: string }).message ??
                'Saqlashda xatolik yuz berdi.'
            )
        } finally {
            setSaving(false)
        }
    }

    // BALLNI O'CHIRISH - FAQAT ADMIN
    async function remove(id: number) {
        if (!isAdmin || saving) return

        const confirmed = window.confirm(
            'Ushbu ballni o‘chirmoqchimisiz?\nBu amalni ortga qaytarib bo‘lmaydi.'
        )

        if (!confirmed) return

        setError('')
        setMessage('')
        setSaving(true)

        try {
            const { error } = await supabase
                .from('zakovat_ballar')
                .delete()
                .eq('id', id)

            if (error) throw error

            if (editingId === id) resetForm()

            await load()
            setMessage('Ball muvaffaqiyatli o‘chirildi!')
        } catch (err) {
            setError(
                (err as { message?: string }).message ??
                'O‘chirishda xatolik.'
            )
        } finally {
            setSaving(false)
        }
    }

    // HISOB-KITOBLAR
    const jamoalar = [...new Set(rows.map(r => r.team))]
    const mavsumdagi = rows.filter(r => r.season === mavsum)
    const oyinlar = [
        ...new Set(mavsumdagi.map(r => r.game_no)),
    ].sort((a, b) => a - b)

    return (
        <main className="page-container">
            {/* SAHIFA SARLAVHASI */}
            <div className="page-heading">
                <div className="section-kicker">ZAKOVAT</div>
                <h1>Zakovat reytingi</h1>
                <p>Mavsumlar, o‘yinlar va jamoalarning natijalari.</p>
            </div>

            {/* XABARLAR */}
            {error && (
                <div className="notice" role="alert">
                    Xatolik: {error}
                </div>
            )}

            {message && (
                <div className="notice" role="status">
                    {message}
                </div>
            )}

            {/* MAVSUMLAR */}
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 10,
                    marginBottom: 20,
                }}
            >
                {MAVSUMLAR.map(m => (
                    <button
                        key={m.id}
                        type="button"
                        className={
                            m.id === mavsum
                                ? 'primary-button'
                                : 'outline-button'
                        }
                        style={
                            m.id === mavsum
                                ? undefined
                                : {
                                    color: 'inherit',
                                    borderColor: 'currentColor',
                                }
                        }
                        onClick={() => {
                            if (editingId !== null) resetForm()
                            setMavsum(m.id)
                            setMessage('')
                        }}
                    >
                        {m.nom}
                    </button>
                ))}
            </div>

            {/* MAVSUM REYTINGI - HAMMA UCHUN */}
            <h2>{MAVSUMLAR.find(m => m.id === mavsum)?.nom}</h2>

            {loading ? (
                <p>Natijalar yuklanmoqda...</p>
            ) : mavsumdagi.length === 0 ? (
                <p>Bu mavsumda hali ball kiritilmagan.</p>
            ) : (
                <div className="schedule-table" style={{ overflowX: 'auto' }}>
                    <table>
                        <thead>
                            <tr>
                                <th>O‘rin</th>
                                <th>Jamoa</th>
                                {oyinlar.map(n => (
                                    <th key={n}>{n}-o‘yin</th>
                                ))}
                                <th>Jami ball</th>
                            </tr>
                        </thead>

                        <tbody>
                            {saralash(mavsumdagi).map((j, i) => (
                                <tr key={j.nom}>
                                    <td>{i + 1}</td>
                                    <td>
                                        <strong>{j.nom}</strong>
                                    </td>
                                    {oyinlar.map(n => (
                                        <td key={n}>
                                            {j.ballar.find(r => r.game_no === n)
                                                ?.points ?? '–'}
                                        </td>
                                    ))}
                                    <td>
                                        <strong>{jami(j.ballar)}</strong>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* FAQAT ADMIN UCHUN BOSHQARUV */}
            {isAdmin && (
                <>
                    <section className="admin-section">
                        <form
                            id="zakovat-form"
                            className="admin-form"
                            onSubmit={save}
                        >
                            <h2>
                                {editingId !== null
                                    ? 'Ballni tahrirlash'
                                    : 'Ball kiritish'}
                            </h2>

                            <label htmlFor="zakovat-team">Jamoa nomi</label>
                            <input
                                id="zakovat-team"
                                list="jamoalar"
                                value={team}
                                onChange={e => setTeam(e.target.value)}
                                placeholder="Jamoa nomini kiriting"
                                required
                            />
                            <datalist id="jamoalar">
                                {jamoalar.map(n => (
                                    <option key={n} value={n} />
                                ))}
                            </datalist>

                            <label htmlFor="zakovat-season">Mavsum</label>
                            <select
                                id="zakovat-season"
                                value={mavsum}
                                onChange={e => setMavsum(e.target.value)}
                            >
                                {MAVSUMLAR.map(m => (
                                    <option key={m.id} value={m.id}>
                                        {m.nom}
                                    </option>
                                ))}
                            </select>

                            <label htmlFor="zakovat-game">
                                Nechanchi o‘yin?
                            </label>
                            <input
                                id="zakovat-game"
                                type="number"
                                min="1"
                                value={oyin}
                                onChange={e => setOyin(e.target.value)}
                                required
                            />

                            <label htmlFor="zakovat-points">Ball</label>
                            <input
                                id="zakovat-points"
                                type="number"
                                min="0"
                                value={points}
                                onChange={e => setPoints(e.target.value)}
                                required
                            />

                            <div
                                style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 10,
                                }}
                            >
                                <button
                                    className="primary-button"
                                    type="submit"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Saqlanmoqda...'
                                        : editingId !== null
                                            ? 'O‘zgarishlarni saqlash'
                                            : 'Ballni saqlash'}
                                </button>

                                {editingId !== null && (
                                    <button
                                        className="outline-button"
                                        type="button"
                                        onClick={resetForm}
                                        disabled={saving}
                                    >
                                        Bekor qilish
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* ADMIN BALLAR JADVALI */}
                    <section className="admin-section">
                        <h2>Jamoalar ballarini boshqarish</h2>

                        {loading ? (
                            <p>Yuklanmoqda...</p>
                        ) : mavsumdagi.length === 0 ? (
                            <p>Hali ball kiritilmagan.</p>
                        ) : (
                            <div
                                className="schedule-table"
                                style={{ overflowX: 'auto' }}
                            >
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Jamoa</th>
                                            <th>O‘yin</th>
                                            <th>Ball</th>
                                            <th>Umumiy ball</th>
                                            <th>Amallar</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {mavsumdagi.map(r => (
                                            <tr key={r.id}>
                                                <td>
                                                    <strong>{r.team}</strong>
                                                </td>
                                                <td>{r.game_no}-o‘yin</td>
                                                <td>{r.points}</td>
                                                <td>
                                                    <strong>
                                                        {jami(
                                                            mavsumdagi.filter(
                                                                x => x.team === r.team
                                                            )
                                                        )}
                                                    </strong>
                                                </td>
                                                <td>
                                                    <div className="zakovat-actions">
                                                        <button
                                                            type="button"
                                                            className="zakovat-edit-btn"
                                                            onClick={() => editBall(r)}
                                                            disabled={saving}
                                                        >
                                                            ✎ Tahrirlash
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="zakovat-delete-btn"
                                                            onClick={() => void remove(r.id)}
                                                            disabled={saving}
                                                            aria-label={`${r.team} jamoasining ballini o‘chirish`}
                                                        >
                                                            🗑 O‘chirish
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}

            {/* UMUMIY REYTING - HAMMA UCHUN */}
            {rows.length > 0 && (
                <>
                    <h2>Umumiy reyting</h2>

                    <div
                        className="schedule-table"
                        style={{ overflowX: 'auto' }}
                    >
                        <table>
                            <thead>
                                <tr>
                                    <th>O‘rin</th>
                                    <th>Jamoa</th>
                                    <th>Kuzgi</th>
                                    <th>Qishki</th>
                                    <th>Bahorgi</th>
                                    <th>Umumiy ball</th>
                                </tr>
                            </thead>

                            <tbody>
                                {saralash(rows).map((j, i) => (
                                    <tr key={j.nom}>
                                        <td>{i + 1}</td>
                                        <td>
                                            <strong>{j.nom}</strong>
                                        </td>
                                        {MAVSUMLAR.map(m => (
                                            <td key={m.id}>
                                                {jami(
                                                    j.ballar.filter(
                                                        r => r.season === m.id
                                                    )
                                                )}
                                            </td>
                                        ))}
                                        <td>
                                            <strong>{jami(j.ballar)}</strong>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* ADMIN TUGMALARI DIZAYNI */}
            <style>{`
                .zakovat-actions {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .zakovat-edit-btn,
                .zakovat-delete-btn {
                    padding: 9px 14px;
                    border-radius: 10px;
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.25s ease;
                    white-space: nowrap;
                }

                .zakovat-edit-btn {
                    color: #2563eb;
                    background: #eff6ff;
                    border: 1px solid #bfdbfe;
                }

                .zakovat-edit-btn:hover:not(:disabled) {
                    background: #dbeafe;
                    transform: translateY(-2px);
                }

                .zakovat-delete-btn {
                    color: #dc2626;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                }

                .zakovat-delete-btn:hover:not(:disabled) {
                    color: white;
                    background: #dc2626;
                    transform: translateY(-2px);
                }

                .zakovat-edit-btn:disabled,
                .zakovat-delete-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                @media (max-width: 600px) {
                    .zakovat-actions {
                        flex-direction: column;
                    }
                }
            `}</style>
        </main>
    )
}

export { ZakovatPage }