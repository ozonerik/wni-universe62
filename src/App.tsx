import { ChevronDown, Compass, FastForward, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { Board } from './components/Board'
import { TileInfo } from './components/Certificate'
import { MusicPicker } from './components/MusicPicker'
import { Log, Players, Wallet } from './components/Players'
import { Popup } from './components/Popup'
import { Results } from './components/Results'
import { Rules } from './components/Rules'
import { Brand, StartScreen } from './components/StartScreen'
import { Table, TurnBar, TurnDialog } from './components/Table'
import { ThemePicker } from './components/ThemePicker'
import { loadTheme, saveTheme } from './lib/storage'
import { paintTheme, themeOf, type ThemeId } from './lib/themes'
import { useGame } from './lib/useGame'
import { hasWebGL, useLayout } from './lib/webgl'

const headerButton = 'tombol flex h-11 min-w-11 items-center justify-center gap-2 px-2.5 font-bold'

// Three.js besar, jadi dimuat terpisah dan hanya kalau perangkatnya sanggup.
const loadStage = () => import('./scene/Stage')
const Stage = lazy(loadStage)

/** Di HP panelnya bisa dilipat supaya papannya lega. Di layar lebar selalu terbuka. */
function Panel({ side, title, open, onToggle, children }: {
  side: 'kiri' | 'kanan'
  title: string
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  return (
    <div className={`panel-${side}`}>
      <button type="button" aria-expanded={open} onClick={onToggle} className="panel-tombol tombol">
        {title} <ChevronDown size={16} strokeWidth={3} className={open ? 'rotate-180' : ''} aria-hidden />
      </button>
      <div className="panel-isi" hidden={!open}>{children}</div>
    </div>
  )
}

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
  const layout = useLayout()
  const [tile, setTile] = useState<number | null>(null)
  const [asking, setAsking] = useState(false)
  const overlay = tile !== null || asking
  const { game, muted, fast, saved, fx, speech, popup, holding, dispatch, ...actions } = useGame(scene, overlay)
  const [theme, setTheme] = useState(() => themeOf(loadTheme()))
  const [cameraReset, setCameraReset] = useState(0)
  // Di HP tegak dompetnya menutupi papan, dan di HP kecil yang direbahkan papannya jadi sempit, jadi awalnya terlipat.
  const [folded, setFolded] = useState(() => ({ datar: { kiri: false, kanan: Math.max(innerWidth, innerHeight) < 740 }, tegak: { kiri: false, kanan: true } }))
  const shut = layout === 'lebar' ? { kiri: false, kanan: false } : folded[layout]
  const fold = (side: 'kiri' | 'kanan') =>
    layout !== 'lebar' && setFolded((all) => ({ ...all, [layout]: { ...all[layout], [side]: !all[layout][side] } }))
  const playing = game !== null

  useEffect(() => {
    setTile(null)
    setAsking(false)
  }, [playing])

  useEffect(() => {
    if (scene) void loadStage().catch(() => setScene(false))
  }, [scene])

  const pickTheme = (id: ThemeId) => {
    const next = themeOf(id)
    setTheme(next)
    paintTheme(next)
    saveTheme(id)
  }

  const openTile = (index: number) => {
    setTile(index)
    document.querySelector('.papan, .panggung')?.scrollIntoView({ block: 'nearest' })
  }

  const popups = game && (
    <>
      {game.phase.name === 'over' && !popup.closed && (
        <Results game={game} active={!overlay} onRestart={actions.restart} onClose={popup.close} />
      )}
      {tile !== null && !asking && <TileInfo game={game} tile={tile} onClose={() => setTile(null)} />}
      {asking && (
        <Popup
          label="Ulang dari awal?"
          role="alertdialog"
          onClose={() => setAsking(false)}
          footer={
            <>
              <button type="button" className="tombol tombol-utama min-h-11 flex-1 font-bold" onClick={actions.restart}>Ya, ulang</button>
              <button type="button" autoFocus className="tombol min-h-11 flex-1 font-bold" onClick={() => setAsking(false)}>Lanjut main</button>
            </>
          }
        >
          <h2 className="pr-9 font-judul text-2xl font-bold">Ulang dari awal?</h2>
          <p className="mt-1">Permainan ini akan dihapus.</p>
        </Popup>
      )}
    </>
  )
  const warning = !saved && (
    <p role="alert" className="mb-3 rounded-2xl bg-white px-3 py-2 text-sm font-semibold">
      Browser menolak penyimpanan, jadi permainan hilang kalau halaman ditutup.
    </p>
  )

  return (
    <div className="layar" data-layout={layout}>
      <header className="kepala mx-auto flex w-full max-w-[100rem] shrink-0 items-center gap-2">
        {!game && <h1 className="judul-ringkas font-judul leading-tight font-semibold"><Brand /></h1>}
        {game && (
          <p className="di-latar rounded-2xl font-judul text-base leading-tight font-semibold sm:text-xl">
            Ronde {game.round}{' '}
            {game.maxRounds !== null && <span className="font-semibold whitespace-nowrap">dari {game.maxRounds}</span>}
          </p>
        )}
        <div className="relative z-30 ml-auto flex gap-1.5 sm:gap-2">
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
          <ThemePicker value={theme.id} onChange={pickTheme} className={headerButton} />
          <MusicPicker className={headerButton} />
          {game && scene && (
            <button type="button" aria-label="Reset kamera" title="Reset kamera" className={headerButton} onClick={() => setCameraReset((n) => n + 1)}>
              <Compass size={18} strokeWidth={2.5} aria-hidden /> <span className="hidden xl:inline">Reset Kamera</span>
            </button>
          )}
          <button type="button" className={headerButton} aria-label={muted ? 'Nyalakan efek dan suara kartu' : 'Matikan efek dan suara kartu'} title="Efek dan suara kartu" onClick={actions.toggleMute}>
            {muted ? <VolumeX strokeWidth={2.5} aria-hidden /> : <Volume2 strokeWidth={2.5} aria-hidden />}
          </button>
        </div>
      </header>

      {!game ? (
        <main key="awal" className="gulir">
          <StartScreen onStart={actions.start} />
        </main>
      ) : scene ? (
        <main className="contents">
          <div className="panggung">
            <Fallback onFail={() => setScene(false)}>
              <Suspense fallback={<p className="absolute inset-0 grid place-items-center font-judul text-lg text-white">Menata papan...</p>}>
                <Stage game={game} fx={fx} fast={fast} speech={speech} theme={theme} reset={cameraReset} layout={layout} players={game.players.length} shut={shut} onOpen={openTile} onLost={() => setScene(false)} />
              </Suspense>
            </Fallback>
          </div>
          <div className="panggung-depan">
            <div className="panggung-giliran"><TurnBar game={game} dispatch={dispatch} popup={popup} /></div>
            {!holding && <TurnDialog game={game} dispatch={dispatch} popup={popup} active={!overlay} quote={layout !== 'lebar'} />}
            {popups}
          </div>
          <div className="panel-wadah">
            <Panel side="kiri" title="Pemain" open={!shut.kiri} onToggle={() => fold('kiri')}>
              {warning}
              <Players game={game} />
            </Panel>
            <Panel side="kanan" title="Dompet dan kabar" open={!shut.kanan} onToggle={() => fold('kanan')}>
              <Wallet game={game} onOpen={openTile} />
              <Log game={game} />
              <Rules />
            </Panel>
          </div>
        </main>
      ) : (
        <main key="papan" className="gulir"><div className="mx-auto grid max-w-[100rem] items-start gap-4 px-2 pt-3 sm:px-4 lg:grid-cols-[13.5rem_minmax(0,1fr)_17rem] xl:grid-cols-[15rem_minmax(0,1fr)_20rem]">
          <div className="order-2 lg:order-1"><Players game={game} /></div>
          <div className="order-1 lg:order-2">
            {warning}
            <Board game={game} onOpen={openTile}>
              <Table game={game} dispatch={dispatch} popup={popup} active={!overlay} />
              {popups}
            </Board>
          </div>
          <div className="order-3 grid gap-4">
            <Wallet game={game} onOpen={openTile} />
            <Log game={game} />
            <Rules />
          </div>
        </div></main>
      )}
    </div>
  )
}
