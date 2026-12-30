import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useState } from 'react'
import { Color, MeshLambertMaterial, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector2, type Texture } from 'three'
import { themeUrl, type Theme } from '../lib/themes'
import { CALM } from './motion'
import { view } from './Rig'

const WIDTH = 120
const pixels = new Vector2()

/** Laut, kain batik, ulos, atau tikar di bawah papan, dari gambar yang sama dengan latar halaman. */
export function Ground({ theme }: { theme: Theme }) {
  const [texture, setTexture] = useState<Texture | null>(null)
  const sharpest = useThree((s) => s.gl.capabilities.getMaxAnisotropy())
  // Motif tegak dilihat dari sudut awal kamera, supaya parang tetap diagonal dan awan tidak miring.
  const turn = useThree((s) => view(s.size.width, s.size.height).turn)

  useEffect(() => {
    let made: Texture | null = null
    let live = true
    const [w, h] = theme.size
    new TextureLoader()
      .loadAsync(themeUrl(theme))
      .then((loaded) => {
        if (!live) return loaded.dispose()
        made = loaded
        made.colorSpace = SRGBColorSpace
        made.wrapS = made.wrapT = RepeatWrapping
        made.anisotropy = Math.min(8, sharpest)
        made.repeat.set(WIDTH / theme.span, WIDTH / ((theme.span * h) / w))
        setTexture(made)
      })
      // Gambarnya gagal dimuat: alas tetap berwarna polos sesuai tema.
      .catch(() => {})
    return () => {
      live = false
      made?.dispose()
      setTexture(null)
    }
  }, [theme, sharpest])

  const { material, high } = useMemo(() => {
    const high = { value: 1 }
    const material = new MeshLambertMaterial({ map: texture, color: texture ? '#ffffff' : theme.base })
    const { shade } = theme
    if (texture && shade) {
      // Gradasi mengikuti layar, bukan papan, jadi tetap terang di atas saat kamera diputar.
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uHigh = high
        shader.uniforms.uTop = { value: new Color(...shade.top) }
        shader.uniforms.uBottom = { value: new Color(...shade.bottom) }
        shader.fragmentShader = `uniform float uHigh;\nuniform vec3 uTop;\nuniform vec3 uBottom;\n${shader.fragmentShader}`.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          diffuseColor.rgb *= mix(uBottom, uTop, clamp(gl_FragCoord.y / uHigh, 0.0, 1.0));`,
        )
      }
      material.customProgramCacheKey = () => 'alas-gradasi'
    }
    return { material, high }
  }, [texture, theme])
  useEffect(() => () => material.dispose(), [material])

  useFrame(({ gl, clock }) => {
    high.value = gl.getDrawingBufferSize(pixels).y
    // Ombak berayun pelan.
    if (texture && theme.id === 'laut' && !CALM) texture.offset.set(Math.sin(clock.elapsedTime * 0.35) * 0.02, Math.sin(clock.elapsedTime * 0.6) * 0.008)
  })

  return (
    <mesh rotation={[-Math.PI / 2, 0, turn]} position-y={-0.62} material={material} receiveShadow>
      <planeGeometry args={[WIDTH, WIDTH]} />
    </mesh>
  )
}
