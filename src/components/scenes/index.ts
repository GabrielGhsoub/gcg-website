import type { SceneName } from './geometry'

/** Starts a scene on its stage and returns the function that stops it. */
type Start = (stage: HTMLElement) => () => void

/**
 * The moving version of each hero drawing, every one in a file of its own: a page downloads
 * only the scene it shows, after it has come alive.
 */
const loaders: Record<SceneName, () => Promise<{ default: Start }>> = {
  atom: () => import('./atom'),
  wave: () => import('./wave'),
  solid: () => import('./solid'),
  helix: () => import('./helix'),
  field: () => import('./field'),
  signal: () => import('./signal'),
  lost: () => import('./lost'),
  orbits: () => import('./orbits'),
}

export function loadScene(name: SceneName): Promise<Start> {
  return loaders[name]().then((module) => module.default)
}
