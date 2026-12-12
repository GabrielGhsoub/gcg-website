// The hero drawing's own thread. It draws on the canvas the page handed over (engine.ts), so its
// frames go straight to the screen: they neither wait for the page nor make it redo its styles.
import atom from './atom'
import field from './field'
import type { CreateScene } from './frame'
import type { SceneName } from './geometry'
import helix from './helix'
import lost from './lost'
import orbits from './orbits'
import { createRunner, type Clock, type Input, type Output, type Runner } from './runner'
import signal from './signal'
import solid from './solid'
import wave from './wave'

/** The first message: which scene, and the canvas to draw it on. */
export interface Start {
  type: 'start'
  scene: SceneName
  canvas: OffscreenCanvas
}

const scenes: Record<SceneName, CreateScene> = {
  atom,
  wave,
  solid,
  helix,
  field,
  signal,
  lost,
  orbits,
}

// Workers in current browsers get animation frames of their own; a timer stands in elsewhere.
const clock: Clock =
  typeof requestAnimationFrame === 'function'
    ? {
        request: (callback) => requestAnimationFrame(callback),
        cancel: (id) => cancelAnimationFrame(id),
      }
    : {
        request: (callback) => setTimeout(() => callback(performance.now()), 1000 / 60),
        cancel: (id) => clearTimeout(id),
      }

let runner: Runner | null = null

self.onmessage = (event: MessageEvent<Start | Input>) => {
  const message = event.data
  if (message.type !== 'start') {
    runner?.handle(message)
    return
  }
  const create = scenes[message.scene]
  if (!create || runner) return
  runner = createRunner({
    canvas: message.canvas,
    create,
    clock,
    makeCanvas: (size) => new OffscreenCanvas(size, size),
    send: (output: Output) => self.postMessage(output),
  })
}
