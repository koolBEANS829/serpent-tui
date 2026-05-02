// app.tsx — Root layout composing all panels
import React, { useEffect } from 'react'
import { Box, Text, useInput, useApp } from 'ink'
import { colors } from './theme'
import { useStore } from './store'
import { FileTreePanel } from './components/file-tree/FileTreePanel'
import { EditorPanel } from './components/editor/EditorPanel'
import { OutputPanel } from './components/output/OutputPanel'
import { StatusBar } from './components/StatusBar'
import { executeFile, executeFolder } from './engine-bridge'

export function App(): React.ReactElement {
  const { exit } = useApp()
  const loadWorkspace = useStore(s => s.loadWorkspace)
  const cycleFocus = useStore(s => s.cycleFocus)
  const saveActiveFile = useStore(s => s.saveActiveFile)
  const activeTabId = useStore(s => s.activeTabId)
  const activeFolder = useStore(s => s.activeFolder)
  const workspacePath = useStore(s => s.workspacePath)
  const status = useStore(s => s.status)
  const modal = useStore(s => s.modal)
  const focusZone = useStore(s => s.focusZone)

  // Load workspace on mount
  useEffect(() => {
    loadWorkspace()
  }, [])

  // Global keybindings
  useInput((input, key) => {
    if (modal) return

    // Tab — cycle focus (only when editor is not active, since editor uses Tab for indentation)
    if (key.tab) {
      if (focusZone !== 'editor') {
        cycleFocus()
      }
      return
    }

    // Ctrl+C — exit
    if (key.ctrl && input === 'c') {
      exit()
      return
    }

    // Ctrl+S — save
    if (key.ctrl && input === 's') {
      saveActiveFile()
      return
    }

    // Ctrl+R — run current file
    if (key.ctrl && input === 'r') {
      if (activeTabId && status !== 'running') {
        executeFile(activeTabId, workspacePath)
      }
      return
    }

    // Ctrl+A — run all (folder)
    if (key.ctrl && input === 'a') {
      if (activeFolder && status !== 'running') {
        executeFolder(activeFolder)
      }
      return
    }
  })

  return (
    <Box flexDirection="column" width="100%" height="100%">
      {/* Main area: file tree + editor */}
      <Box flexGrow={1}>
        <FileTreePanel />
        <Box flexDirection="column" flexGrow={1}>
          <EditorPanel />
          <OutputPanel />
        </Box>
      </Box>

      {/* Status bar */}
      <StatusBar />
    </Box>
  )
}
