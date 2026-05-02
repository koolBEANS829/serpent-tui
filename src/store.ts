// store.ts — Zustand state management for the Serpent TUI
import { create } from 'zustand'
import * as fs from 'fs'
import * as path from 'path'

export interface FileNode {
  name: string
  path: string
  type: 'impulse' | 'repeating' | 'chain' | 'py' | 'log' | 'txt' | 'folder'
}

export interface OutputLine {
  text: string
  type: 'success' | 'value' | 'header' | 'skip' | 'error' | 'info'
}

export interface TabInfo {
  id: string
  name: string
  path: string
  modified: boolean
}

export type FocusZone = 'tree' | 'editor' | 'output'

export interface SerpentState {
  // Workspace
  workspacePath: string
  activeFolder: string

  // File tree
  treeFiles: FileNode[]
  treeLogs: FileNode[]
  treeGlobals: FileNode[]
  selectedTreeIndex: number
  sections: { files: boolean; logs: boolean; globals: boolean }

  // Editor
  openTabs: TabInfo[]
  activeTabId: string | null
  buffers: Record<string, string[]>
  cursorLine: number
  cursorCol: number

  // Output
  outputLines: OutputLine[]

  // Status
  status: 'ready' | 'running'
  indexed: boolean
  globalsCount: number

  // Focus
  focusZone: FocusZone

  // Modal
  modal: { type: 'file' | 'folder'; visible: boolean } | null

  // Actions
  loadWorkspace: () => void
  openFile: (filePath: string) => void
  closeTab: (id: string) => void
  setActiveTab: (id: string) => void
  appendOutput: (line: OutputLine) => void
  clearOutput: () => void
  setStatus: (s: 'ready' | 'running') => void
  toggleSection: (name: 'files' | 'logs' | 'globals') => void
  updateBufferLine: (id: string, lineIdx: number, content: string) => void
  insertLine: (id: string, lineIdx: number, content: string) => void
  deleteLine: (id: string, lineIdx: number) => void
  setCursor: (line: number, col: number) => void
  setFocus: (zone: FocusZone) => void
  cycleFocus: () => void
  setSelectedTreeIndex: (i: number) => void
  showModal: (type: 'file' | 'folder') => void
  hideModal: () => void
  saveActiveFile: () => void
  markModified: (id: string) => void
}

function getFileType(name: string): FileNode['type'] {
  if (name.endsWith('.impulse')) return 'impulse'
  if (name.endsWith('.repeating')) return 'repeating'
  if (name.endsWith('.chain')) return 'chain'
  if (name.endsWith('.py')) return 'py'
  if (name.endsWith('.txt')) return 'txt'
  if (name.endsWith('.log')) return 'log'
  return 'txt'
}

function isSerpentFile(name: string): boolean {
  return /\.(impulse|repeating|chain)$/.test(name)
}

function sortFiles(a: string, b: string): number {
  const numA = parseInt(a.match(/^(\d+)/)?.[1] ?? '999')
  const numB = parseInt(b.match(/^(\d+)/)?.[1] ?? '999')
  if (numA !== numB) return numA - numB
  return a.localeCompare(b)
}

function listDir(dirPath: string, filter?: (name: string) => boolean): FileNode[] {
  if (!fs.existsSync(dirPath)) return []
  const entries = fs.readdirSync(dirPath).filter(f => !f.startsWith('.'))
  const filtered = filter ? entries.filter(filter) : entries
  return filtered.sort(sortFiles).map(name => ({
    name,
    path: path.join(dirPath, name),
    type: getFileType(name),
  }))
}

export const useStore = create<SerpentState>((set, get) => ({
  // Workspace
  workspacePath: process.cwd(),
  activeFolder: '',

  // File tree
  treeFiles: [],
  treeLogs: [],
  treeGlobals: [],
  selectedTreeIndex: 0,
  sections: { files: true, logs: false, globals: true },

  // Editor
  openTabs: [],
  activeTabId: null,
  buffers: {},
  cursorLine: 0,
  cursorCol: 0,

  // Output
  outputLines: [],

  // Status
  status: 'ready',
  indexed: false,
  globalsCount: 0,

  // Focus
  focusZone: 'tree',

  // Modal
  modal: null,

  // --- Actions ---

  loadWorkspace: () => {
    const ws = get().workspacePath
    // Find the first subfolder containing serpent files
    const subdirs = fs.readdirSync(ws).filter(f => {
      const full = path.join(ws, f)
      return fs.statSync(full).isDirectory() && !f.startsWith('.') && f !== 'node_modules' && f !== 'tui' && f !== 'dist'
    })

    let activeFolder = ''
    for (const dir of subdirs) {
      const full = path.join(ws, dir)
      const files = fs.readdirSync(full)
      if (files.some(isSerpentFile)) {
        activeFolder = full
        break
      }
    }

    const treeFiles = activeFolder ? listDir(activeFolder, isSerpentFile) : []
    const treeLogs = listDir(path.join(ws, 'logs'))
    const treeGlobals = listDir(path.join(ws, 'globals'), n => n.endsWith('.py'))

    // Count exported functions in globals
    let globalsCount = 0
    for (const g of treeGlobals) {
      try {
        const content = fs.readFileSync(g.path, 'utf8')
        const matches = content.match(/^def [a-z_]+\(/gm)
        if (matches) globalsCount += matches.filter(m => !m.includes('def _')).length
      } catch { /* skip */ }
    }

    set({ activeFolder, treeFiles, treeLogs, treeGlobals, globalsCount })
  },

  openFile: (filePath: string) => {
    const state = get()
    const name = path.basename(filePath)
    const id = filePath

    // Already open? Just switch to it
    const existing = state.openTabs.find(t => t.id === id)
    if (existing) {
      set({ activeTabId: id, focusZone: 'editor', cursorLine: 0, cursorCol: 0 })
      return
    }

    // Read file
    let content: string[]
    try {
      content = fs.readFileSync(filePath, 'utf8').split('\n')
    } catch {
      content = ['']
    }

    const tab: TabInfo = { id, name, path: filePath, modified: false }
    set({
      openTabs: [...state.openTabs, tab],
      activeTabId: id,
      buffers: { ...state.buffers, [id]: content },
      focusZone: 'editor',
      cursorLine: 0,
      cursorCol: 0,
    })
  },

  closeTab: (id: string) => {
    const state = get()
    const tabs = state.openTabs.filter(t => t.id !== id)
    const newBuffers = { ...state.buffers }
    delete newBuffers[id]

    let activeTabId = state.activeTabId
    if (activeTabId === id) {
      activeTabId = tabs.length > 0 ? tabs[tabs.length - 1].id : null
    }

    set({ openTabs: tabs, activeTabId, buffers: newBuffers })
  },

  setActiveTab: (id: string) => {
    set({ activeTabId: id, cursorLine: 0, cursorCol: 0 })
  },

  appendOutput: (line: OutputLine) => {
    set(state => ({ outputLines: [...state.outputLines, line] }))
  },

  clearOutput: () => set({ outputLines: [] }),

  setStatus: (s) => set({ status: s }),

  toggleSection: (name) => {
    set(state => ({
      sections: { ...state.sections, [name]: !state.sections[name] }
    }))
  },

  updateBufferLine: (id, lineIdx, content) => {
    set(state => {
      const buf = [...(state.buffers[id] || [''])]
      buf[lineIdx] = content
      return { buffers: { ...state.buffers, [id]: buf } }
    })
  },

  insertLine: (id, lineIdx, content) => {
    set(state => {
      const buf = [...(state.buffers[id] || [''])]
      buf.splice(lineIdx, 0, content)
      return { buffers: { ...state.buffers, [id]: buf } }
    })
  },

  deleteLine: (id, lineIdx) => {
    set(state => {
      const buf = [...(state.buffers[id] || [''])]
      if (buf.length <= 1) return state
      buf.splice(lineIdx, 1)
      return { buffers: { ...state.buffers, [id]: buf } }
    })
  },

  setCursor: (line, col) => set({ cursorLine: line, cursorCol: col }),

  setFocus: (zone) => set({ focusZone: zone }),

  cycleFocus: () => {
    const zones: FocusZone[] = ['tree', 'editor', 'output']
    const current = zones.indexOf(get().focusZone)
    set({ focusZone: zones[(current + 1) % zones.length] })
  },

  setSelectedTreeIndex: (i) => set({ selectedTreeIndex: i }),

  showModal: (type) => set({ modal: { type, visible: true } }),
  hideModal: () => set({ modal: null }),

  saveActiveFile: () => {
    const state = get()
    if (!state.activeTabId) return
    const buf = state.buffers[state.activeTabId]
    if (!buf) return

    const tab = state.openTabs.find(t => t.id === state.activeTabId)
    if (!tab) return

    try {
      fs.writeFileSync(tab.path, buf.join('\n'), 'utf8')
      set({
        openTabs: state.openTabs.map(t =>
          t.id === state.activeTabId ? { ...t, modified: false } : t
        )
      })
    } catch { /* silently fail */ }
  },

  markModified: (id) => {
    set(state => ({
      openTabs: state.openTabs.map(t =>
        t.id === id ? { ...t, modified: true } : t
      )
    }))
  },
}))

