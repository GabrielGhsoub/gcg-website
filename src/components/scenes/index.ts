import type { CreateScene } from './frame'
import type { SceneName } from './geometry'

/**
 * The moving version of each hero drawing, every one in a file of its own, for browsers that
 * draw on the page itself (engine.ts): a page downloads only the scene it shows, after it has
 * come alive. The drawing worker carries all of them.
 */
const loaders: Record<SceneName, () => Promise<{ default: CreateScene }>> = {
  atom: () => import('./atom'),
  wave: () => import('./wave'),
  solid: () => import('./solid'),
  helix: () => import('./helix'),
  field: () => import('./field'),
  signal: () => import('./signal'),
  lost: () => import('./lost'),
  orbits: () => import('./orbits'),
}

export function loadScene(name: SceneName): Promise<CreateScene> {
  return loaders[name]().then((module) => module.default)
}
