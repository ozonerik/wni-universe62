import { FastForward, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Board } from './components/Board'
import { TileInfo } from './components/Certificate'
import { Log, Players, Wallet } from './components/Players'
import { Results } from './components/Results'
import { Rules } from './components/Rules'
import { StartScreen } from './components/StartScreen'
import { Table, TurnBar, TurnDialog } from './components/Table'
import { useGame } from './lib/useGame'
import { hasWebGL, useWide } from './lib/webgl'

const headerButton = 'tombol flex h-11 items-center gap-2 px-3 font-bold'

// Three.js besar, jadi dimuat terpisah dan hanya kalau perangkatnya sanggup.
const loadStage = () => import('./scene/Stage')
const Stage = lazy(loadStage)

/** Kalau papan 3D gagal dimuat atau error, permainan lanjut di papan 2D. */
class Fallback extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function App() {
  const [scene, setScene] = useState(hasWebGL)
  const wide = useWide()
  const { game, muted, fast, saved, fx, holding, dispatch, ...actions } = useGame(scene)
  const [tile, setTile] = useState<number | null>(null)
  const [asking, setAsking] = useState(false)
  const playing = game !== null

  useEffect(() => {
    window.scrollTo({ top: 0 })
    setTile(null)
    setAsking(false)
  }, [playing])

  useEffect(() => {
    if (scene) void loadStage().catch(() => setScene(false))
  }, [scene])

  const openTile = (index: number) => {
    setTile(index)
    document.querySelector('.papan, .panggung')?.scrollIntoView({ block: 'nearest' })
  }

  const popups = game && (
    <>
      {game.phase.name === 'over' && <Results game={game} onRestart={actions.restart} />}
        {tile !== null && <TileInfo game={game} tile={tile} onClose={() => setTile(null)} />}
        {asking && (
          <div className="kartu-tengah kartu-masuk bg-white" role="alertdialog" aria-label="Ulang dari awal?">
            <h2 className="font-judul text-2xl font-bold">Ulang dari awal?</h2>
            <p className="mt-1">Permainan ini akan dihapus.</p>
            <div className="mt-4 flex gap-2.5">
              <button type="button" className="tombol min-h-11 flex-1 bg-koral font-bold" onClick={actions.restart}>Ya, ulang</button>
              <button type="button" autoFocus className="tombol min-h-11 flex-1 bg-white font-bold" onClick={() => setAsking(false)}>Lanjut main</button>
            </div>
          </div>
        )}
    </>
  )
  const warning = !saved && (
    <p role="alert" className="mb-3 rounded-2xl bg-white px-3 py-2 text-sm font-semibold">
      Browser menolak penyimpanan, jadi permainan hilang kalau halaman ditutup.
    </p>
  )

  return (
    <div className="min-h-dvh overflow-x-clip pb-8">
      <header className="relative z-10 mx-auto flex max-w-[100rem] items-center gap-2 px-3 pt-3 sm:px-4">
        {game && (
          <p className="font-judul text-xl leading-tight font-semibold text-white">
            Ronde {game.round}
            {game.maxRounds !== null && <span className="font-semibold"> dari {game.maxRounds}</span>}
          </p>
        )}
        <div className="ml-auto flex gap-2">
          {game && (
            <>
              <button type="button" aria-pressed={fast} aria-label="Mode cepat" className={`${headerButton} ${fast ? 'bg-pucuk' : ''}`} onClick={actions.toggleFast}>
                <FastForward size={18} strokeWidth={2.75} aria-hidden /> <span className="hidden sm:inline">Cepat</span>
              </button>
              <button type="button" aria-label="Ulang dari awal" className={`${headerButton} `} onClick={() => setAsking(true)}>
                <RotateCcw size={18} strokeWidth={2.75} aria-hidden /> <span className="hidden sm:inline">Ulang</span>
              </button>
            </>
          )}
          <button type="button" className="tombol grid size-11 place-items-center " aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'} onClick={actions.toggleMute}>
            {muted ? <VolumeX strokeWidth={2.5} aria-hidden /> : <Volume2 strokeWidth={2.5} aria-hidden />}
          </button>
        </div>
      </header>

      {!game ? (
        <main>
          <StartScreen onStart={actions.start} />
          <div className="mx-auto max-w-6xl px-4"><Rules /></div>
        </main>
      ) : scene ? (
        <main className="lg:contents">
          <div className="panggung">
            <Fallback onFail={() => setScene(false)}>
              <Suspense fallback={<p className="absolute inset-0 grid place-items-center font-judul text-lg text-white">Menata papan...</p>}>
                <Stage game={game} fx={fx} fast={fast} wide={wide} onOpen={openTile} onLost={() => setScene(false)} />
              </Suspense>
            </Fallback>
            <div className="panggung-depan">
              <div className="panggung-giliran"><TurnBar game={game} dispatch={dispatch} /></div>
              {!holding && <TurnDialog game={game} dispatch={dispatch} />}
              {popups}
            </div>
          </div>
          <div className="panel-kiri">
            {warning}
            <Players game={game} />
          </div>
          <div className="panel-kanan">
            <Wallet game={game} onOpen={openTile} />
            <Log game={game} />
            <Rules />
          </div>
        </main>
      ) : (
        <main className="mx-auto grid max-w-[100rem] items-start gap-4 px-2 pt-3 sm:px-4 lg:grid-cols-[13.5rem_minmax(0,1fr)_17rem] xl:grid-cols-[15rem_minmax(0,1fr)_20rem]">
          <div className="order-2 lg:order-1"><Players game={game} /></div>
          <div className="order-1 lg:order-2">
            {warning}
            <Board game={game} onOpen={openTile}>
              <Table game={game} dispatch={dispatch} />
              {popups}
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
