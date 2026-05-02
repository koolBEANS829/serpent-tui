// FileTreePanel.tsx — Left panel showing workspace files, logs, and globals
import React from 'react'
import { Box, Text, useInput } from 'ink'
import { colors } from '../../theme'
import { useStore } from '../../store'
import { TreeSection } from './TreeSection'
import { FileEntry } from './FileEntry'
import { NewItemModal } from './NewItemModal'
import { executeFolder } from '../../engine-bridge'

const TREE_WIDTH = 32

export function FileTreePanel(): React.ReactElement {
  const focusZone = useStore(s => s.focusZone)
  const sections = useStore(s => s.sections)
  const treeFiles = useStore(s => s.treeFiles)
  const treeLogs = useStore(s => s.treeLogs)
  const treeGlobals = useStore(s => s.treeGlobals)
  const selectedTreeIndex = useStore(s => s.selectedTreeIndex)
  const activeTabId = useStore(s => s.activeTabId)
  const activeFolder = useStore(s => s.activeFolder)
  const modal = useStore(s => s.modal)
  const status = useStore(s => s.status)

  const toggleSection = useStore(s => s.toggleSection)
  const setSelectedTreeIndex = useStore(s => s.setSelectedTreeIndex)
  const openFile = useStore(s => s.openFile)
  const showModal = useStore(s => s.showModal)

  const isFocused = focusZone === 'tree'

  // Build flat navigable list reactively from current state
  // Sections are navigable headers; files under open sections are navigable entries
  type FlatItem =
    | { kind: 'section'; label: 'files' | 'logs' | 'globals' }
    | { kind: 'file'; path: string; name: string; section: string }

  const flatItems: FlatItem[] = []
  flatItems.push({ kind: 'section', label: 'files' })
  if (sections.files) {
    for (const f of treeFiles) flatItems.push({ kind: 'file', path: f.path, name: f.name, section: 'files' })
  }
  flatItems.push({ kind: 'section', label: 'logs' })
  if (sections.logs) {
    for (const f of treeLogs) flatItems.push({ kind: 'file', path: f.path, name: f.name, section: 'logs' })
  }
  flatItems.push({ kind: 'section', label: 'globals' })
  if (sections.globals) {
    for (const f of treeGlobals) flatItems.push({ kind: 'file', path: f.path, name: f.name, section: 'globals' })
  }

  const clampedIndex = Math.min(selectedTreeIndex, flatItems.length - 1)

  useInput((input, key) => {
    if (!isFocused || modal) return

    if (key.upArrow) {
      setSelectedTreeIndex(Math.max(0, clampedIndex - 1))
      return
    }
    if (key.downArrow) {
      setSelectedTreeIndex(Math.min(flatItems.length - 1, clampedIndex + 1))
      return
    }

    if (key.return) {
      const item = flatItems[clampedIndex]
      if (!item) return
      if (item.kind === 'section') {
        toggleSection(item.label)
      } else {
        openFile(item.path)
      }
      return
    }

    // Run folder from tree
    if (input === 'r' && !key.ctrl) {
      if (activeFolder && status !== 'running') {
        executeFolder(activeFolder)
      }
      return
    }

    if (input === 'n' && !key.ctrl) {
      showModal('file')
      return
    }
    if (input === 'N') {
      showModal('folder')
      return
    }
  }, { isActive: isFocused && !modal })

  // Render with selection indicator — track index as we render
  let renderIdx = 0

  function isSelected(idx: number) {
    return idx === clampedIndex && isFocused
  }

  // Render a section header row with optional selection highlight
  function renderSectionHeader(
    label: string,
    collapsed: boolean,
    idx: number,
    actions?: React.ReactElement
  ) {
    const sel = isSelected(idx)
    // When selected: ▸ replaces the chevron. When not selected: show chevron normally.
    const chevron = sel ? '▸' : (collapsed ? '▸' : '▾')
    const chevronColor = sel ? colors.teal : colors.dimWhite

    return (
      <Box justifyContent="space-between" paddingLeft={1}>
        <Text>
          <Text color={chevronColor} bold={sel}>{chevron}</Text>
          <Text color={sel ? colors.white : colors.white} bold> {label}</Text>
        </Text>
        {actions && <Box marginRight={1}>{actions}</Box>}
      </Box>
    )
  }

  // Render section entries
  function renderFileEntries(
    nodes: Array<{ name: string; path: string; type: string }>,
    startIdx: number
  ) {
    return nodes.map((f, i) => {
      const idx = startIdx + i
      const sel = isSelected(idx)
      return (
        <FileEntry
          key={f.path}
          node={f as any}
          selected={sel}
          active={activeTabId === f.path}
        />
      )
    })
  }

  // Count items per section to know their start indices
  const filesSectionIdx = 0
  const filesEntriesStart = 1
  const logsSectionIdx = 1 + (sections.files ? treeFiles.length : 0)
  const logsEntriesStart = logsSectionIdx + 1
  const globalsSectionIdx = logsSectionIdx + 1 + (sections.logs ? treeLogs.length : 0)
  const globalsEntriesStart = globalsSectionIdx + 1

  return (
    <Box
      flexDirection="column"
      width={TREE_WIDTH}
      borderStyle="single"
      borderColor={isFocused ? colors.teal : colors.border}
    >
      {/* Header */}
      <Box justifyContent="space-between" paddingLeft={1} paddingRight={1}>
        <Text color={colors.white} bold>workspace</Text>
        <Text color={colors.teal} bold>▶ run all</Text>
      </Box>

      {/* Files section */}
      {renderSectionHeader(
        'files',
        !sections.files,
        filesSectionIdx,
        <Text>
          <Text color={colors.dimWhite}>+</Text>
          <Text color={colors.dimWhite}> ⊞</Text>
        </Text>
      )}
      {sections.files && (
        <Box flexDirection="column" paddingLeft={2}>
          {renderFileEntries(treeFiles, filesEntriesStart)}
        </Box>
      )}

      {/* Logs section */}
      {renderSectionHeader('logs', !sections.logs, logsSectionIdx)}
      {sections.logs && (
        <Box flexDirection="column" paddingLeft={2}>
          {renderFileEntries(treeLogs, logsEntriesStart)}
        </Box>
      )}

      {/* Globals section */}
      {renderSectionHeader('globals', !sections.globals, globalsSectionIdx)}
      {sections.globals && (
        <Box flexDirection="column" paddingLeft={2}>
          {renderFileEntries(treeGlobals, globalsEntriesStart)}
        </Box>
      )}

      {/* Spacer */}
      <Box flexGrow={1} />

      {/* New item modal */}
      {modal && <NewItemModal />}
    </Box>
  )
}
