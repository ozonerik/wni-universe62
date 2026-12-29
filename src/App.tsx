import { RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useEffect } from 'react'
import { EndingCard } from './components/EndingCard'
import { EventCard } from './components/EventCard'
import { KtpCard } from './components/KtpCard'
import { LifeLog } from './components/LifeLog'
import { StartScreen } from './components/StartScreen'
import { YearReportCard } from './components/YearReportCard'
import { useGame } from './lib/useGame'

export default function App() {
  const { game, muted, saved, ...actions } = useGame()

  // Di HP, tahun baru harus dimulai dari atas layar.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [game?.age, game?.phase === 'over'])

  return (
    <div className="min-h-dvh pb-10">
      <div className="terpal h-4 border-b-[3px] border-tinta" aria-hidden />
      <header className="mx-auto flex max-w-7xl items-center gap-2 px-4 pt-4">
        {game && (
          <p className="font-judul text-xl font-extrabold">
            WNI Universe <span className="text-red-700">+62</span>
          </p>
        )}
        <div className="ml-auto flex gap-2">
          {game && game.phase !== 'over' && (
            <button
              type="button"
              className="tekan flex h-11 items-center gap-2 bg-white px-3 font-bold hover:bg-ktp"
              onClick={() => {
                if (confirm('Ulang dari awal? Simpanan hidup ini akan dihapus.')) actions.restart()
              }}
            >
              <RotateCcw size={18} strokeWidth={2.75} aria-hidden />
              Ulang
            </button>
          )}
          <button
            type="button"
            className="tekan grid size-11 place-items-center bg-white hover:bg-ktp"
            aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            onClick={actions.toggleMute}
          >
            {muted ? <VolumeX strokeWidth={2.5} aria-hidden /> : <Volume2 strokeWidth={2.5} aria-hidden />}
          </button>
        </div>
      </header>

      {!game ? (
        <main>
          <StartScreen onStart={actions.start} />
        </main>
      ) : (
        <main className="mx-auto grid max-w-7xl items-start gap-5 px-4 pt-4 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)_280px]">
          <KtpCard game={game} />
          <div className="grid gap-5">
            {!saved && (
              <p role="alert" className="border-[3px] border-tinta bg-cabai px-4 py-2.5 font-semibold text-white">
                Browser menolak penyimpanan, jadi progres hilang kalau halaman ditutup.
              </p>
            )}
            {game.phase === 'over' ? (
              <EndingCard game={game} onRestart={actions.restart} />
            ) : (
              <>
                {game.phase === 'event' && game.report && (
                  <YearReportCard key={game.year} report={game.report} year={game.year} />
                )}
                <EventCard game={game} onChoose={actions.choose} onAdvance={actions.advance} />
              </>
            )}
          </div>
          <div className="lg:col-start-2 xl:col-start-3">
            <LifeLog log={game.log} />
          </div>
        </main>
      )}
    </div>
  )
}
