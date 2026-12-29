import { FastForward, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Board } from './components/Board'
import { TileInfo } from './components/Certificate'
import { Log, Players, Wallet } from './components/Players'
import { Results } from './components/Results'
import { Rules } from './components/Rules'
import { StartScreen } from './components/StartScreen'
import { Table } from './components/Table'
import { useGame } from './lib/useGame'

const headerButton = 'tekan flex h-11 items-center gap-2 px-3 font-bold'

export default function App() {
  const { game, muted, fast, saved, dispatch, ...actions } = useGame()
  const [tile, setTile] = useState<number | null>(null)
  const [asking, setAsking] = useState(false)
  const playing = game !== null

  useEffect(() => {
    window.scrollTo({ top: 0 })
    setTile(null)
    setAsking(false)
  }, [playing])

  const openTile = (index: number) => {
    setTile(index)
    document.querySelector('.papan')?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <div className="min-h-dvh overflow-x-clip pb-8">
      <div className="terpal h-3 border-b-[3px] border-tinta" aria-hidden />
      <header className="mx-auto flex max-w-[100rem] items-center gap-2 px-3 pt-3 sm:px-4">
        {game && (
          <p className="font-judul text-lg leading-tight font-extrabold">
            Ronde {game.round}
            {game.maxRounds !== null && <span className="font-semibold"> dari {game.maxRounds}</span>}
          </p>
        )}
        <div className="ml-auto flex gap-2">
          {game && (
            <>
              <button type="button" aria-pressed={fast} aria-label="Mode cepat" className={`${headerButton} ${fast ? 'bg-pandan' : 'bg-white hover:bg-ktp'}`} onClick={actions.toggleFast}>
                <FastForward size={18} strokeWidth={2.75} aria-hidden /> <span className="hidden sm:inline">Cepat</span>
              </button>
              <button type="button" aria-label="Ulang dari awal" className={`${headerButton} bg-white hover:bg-ktp`} onClick={() => setAsking(true)}>
                <RotateCcw size={18} strokeWidth={2.75} aria-hidden /> <span className="hidden sm:inline">Ulang</span>
              </button>
            </>
          )}
          <button type="button" className="tekan grid size-11 place-items-center bg-white hover:bg-ktp" aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'} onClick={actions.toggleMute}>
            {muted ? <VolumeX strokeWidth={2.5} aria-hidden /> : <Volume2 strokeWidth={2.5} aria-hidden />}
          </button>
        </div>
      </header>

      {!game ? (
        <main>
          <StartScreen onStart={actions.start} />
          <div className="mx-auto max-w-5xl px-4"><Rules /></div>
        </main>
      ) : (
        <main className="mx-auto grid max-w-[100rem] items-start gap-4 px-2 pt-3 sm:px-4 lg:grid-cols-[13.5rem_minmax(0,1fr)_17rem] xl:grid-cols-[15rem_minmax(0,1fr)_20rem]">
          <div className="order-2 lg:order-1"><Players game={game} /></div>
          <div className="order-1 lg:order-2">
            {!saved && (
              <p role="alert" className="mb-3 border-[3px] border-tinta bg-white px-3 py-2 text-sm font-semibold">
                Browser menolak penyimpanan, jadi permainan hilang kalau halaman ditutup.
              </p>
            )}
            <Board game={game} onOpen={openTile}>
              <Table game={game} dispatch={dispatch} />
              {game.phase.name === 'over' && <Results game={game} onRestart={actions.restart} />}
              {tile !== null && <TileInfo game={game} tile={tile} onClose={() => setTile(null)} />}
              {asking && (
                <div className="kartu-tengah kartu-masuk bg-white" role="alertdialog" aria-label="Ulang dari awal?">
                  <h2 className="font-judul text-2xl font-extrabold">Ulang dari awal?</h2>
                  <p className="mt-1">Permainan ini akan dihapus.</p>
                  <div className="mt-4 flex gap-2.5">
                    <button type="button" className="tekan min-h-11 flex-1 bg-cabai font-extrabold" onClick={actions.restart}>Ya, ulang</button>
                    <button type="button" autoFocus className="tekan min-h-11 flex-1 bg-white font-extrabold" onClick={() => setAsking(false)}>Lanjut main</button>
                  </div>
                </div>
              )}
            </Board>
          </div>
          <div className="order-3 grid gap-4">
            <Wallet game={game} onOpen={openTile} />
            <Log game={game} />
            <Rules />
          </div>
        </main>
      )}
    </div>
  )
}
