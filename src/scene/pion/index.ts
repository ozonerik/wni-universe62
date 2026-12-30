import type { PawnId } from '../../game/types'
import { anakkos } from './anakkos'
import type { Rig } from './bagian'
import { emak } from './emak'
import { ojol } from './ojol'
import { oren } from './oren'
import { pakrt } from './pakrt'
import { sultan } from './sultan'

export type { Rig } from './bagian'

const MAKERS: Record<PawnId, () => Rig> = { ojol, emak, pakrt, oren, sultan, anakkos }
const made = new Map<PawnId, Rig>()

/** Dibentuk sekali per tokoh, saat pertama kali dipakai. */
export function rigOf(id: PawnId): Rig {
  if (!made.has(id)) made.set(id, MAKERS[id]())
  return made.get(id)!
}
