import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { MeshLambertMaterial } from 'three'
import { CALM } from './motion'

/** Laut low-poly. Ombaknya dihitung di GPU supaya ringan di HP. */
export function Sea() {
  const { material, time } = useMemo(() => {
    const time = { value: 0 }
    const material = new MeshLambertMaterial({ color: '#0d5a6c', flatShading: true })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed.z += sin(position.x * 0.7 + uTime * 0.9) * 0.24
          + sin(position.y * 0.9 - uTime * 0.7 + position.x * 0.35) * 0.22;`,
      )
    }
    return { material, time }
  }, [])
  useFrame((_, delta) => {
    if (!CALM) time.value += Math.min(delta, 0.1)
  })
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.95} material={material} receiveShadow>
      <planeGeometry args={[110, 110, 84, 84]} />
    </mesh>
  )
}
