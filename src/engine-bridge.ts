// engine-bridge.ts — Wraps the Serpent engine for TUI consumption
import * as path from 'path'
import { createRequire } from 'module'
import { OutputLine, useStore } from './store'

// The engine uses CJS, so we need createRequire to load it from ESM
const require = createRequire(import.meta.url)

// We'll lazily load the engine to handle the CJS/ESM interop
let engineModule: any = null
function getEngine() {
  if (!engineModule) {
    const enginePath = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../executor.ts')
    engineModule = require(enginePath)
  }
  return engineModule
}

function classifyOutput(msg: string): OutputLine['type'] {
  if (msg.includes('✗') || msg.includes('failed')) return 'error'
  if (msg.includes('skipped')) return 'skip'
  if (msg.includes('[serpent]')) return 'header'
  if (msg.includes('✓')) return 'success'
  if (msg.includes('→') || msg.includes('result')) return 'value'
  return 'info'
}

function createLogger(): (msg: string) => void {
  return (msg: string) => {
    const store = useStore.getState()
    store.appendOutput({ text: msg, type: classifyOutput(msg) })
  }
}

export async function executeFile(filePath: string, workspacePath: string): Promise<void> {
  const store = useStore.getState()
  store.clearOutput()
  store.setStatus('running')

  const log = createLogger()
  const engine = getEngine()

  const ctx = {
    file: {},
    folder: {},
    global: {},
    successCount: 1,
    reps: {},
    workspaceRoot: workspacePath,
    log,
  }

  try {
    log(`[serpent] Running file: ${path.basename(filePath)}`)
    await engine.runFile(filePath, ctx, log)
    log(`[serpent] Complete.`)
  } catch (e: any) {
    log(`[serpent] ✗ Error: ${e.message}`)
  } finally {
    store.setStatus('ready')
  }
}

export async function executeFolder(folderPath: string): Promise<void> {
  const store = useStore.getState()
  store.clearOutput()
  store.setStatus('running')

  const log = createLogger()
  const engine = getEngine()

  try {
    await engine.runFolder(folderPath, log)
  } catch (e: any) {
    log(`[serpent] ✗ Error: ${e.message}`)
  } finally {
    store.setStatus('ready')
  }
}
