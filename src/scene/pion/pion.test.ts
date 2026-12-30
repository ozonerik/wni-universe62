import { Box3, type BufferGeometry } from 'three'
import { describe, expect, it } from 'vitest'
import type { PawnId } from '../../game/types'
import type { Vec } from '../parts'
import { rigOf } from '.'

const IDS: PawnId[] = ['ojol', 'emak', 'pakrt', 'oren', 'sultan', 'anakkos']

function boxOf(id: PawnId) {
  const rig = rigOf(id)
  const all = new Box3()
  let triangles = 0
  const add = (geometry: BufferGeometry, [x, y, z]: Vec = [0, 0, 0]) => {
    geometry.computeBoundingBox()
    const box = geometry.boundingBox!.clone()
    box.min.add({ x, y, z })
    box.max.add({ x, y, z })
    all.union(box)
    triangles += geometry.index!.count / 3
  }
  add(rig.rest ?? rig.body, rig.at)
  rig.wheels?.at.forEach((at) => add(rig.wheels!.geometry, at))
  if (rig.ride) {
    const { at, body, wheels } = rig.ride
    add(body, at)
    wheels?.at.forEach((w) => add(wheels.geometry, [w[0] + at[0], w[1] + at[1], w[2] + at[2]]))
  }
  return { all, triangles, rig }
}

describe('pion 3D', () => {
  it.each(IDS)('%s menapak tepat di permukaan petak dan muat di petaknya', (id) => {
    const { all, triangles, rig } = boxOf(id)
    expect(Math.abs(all.min.y)).toBeLessThan(0.004)
    expect(Math.max(-all.min.x, all.max.x, -all.min.z, all.max.z)).toBeLessThan(0.52)
    expect(Math.abs(all.max.y - rig.tall)).toBeLessThan(0.08)
    expect(triangles).toBeLessThan(16000)
  })

  it('sein Emak berada di sisi yang sama dengan gambar referensi', () => {
    expect(rigOf('emak').signal![0]).toBeLessThan(0)
  })
})
