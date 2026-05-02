// CodeEditor.tsx — Line-numbered code editor with syntax highlighting and cursor
import React, { useState, useEffect } from 'react'
import { Box, Text, useInput } from 'ink'
import { colors } from '../../theme'
import { useStore } from '../../store'
import { SyntaxLine } from './SyntaxHighlighter'

export function CodeEditor(): React.ReactElement {
  const activeTabId = useStore(s => s.activeTabId)
  const buffers = useStore(s => s.buffers)
  const cursorLine = useStore(s => s.cursorLine)
  const cursorCol = useStore(s => s.cursorCol)
  const focusZone = useStore(s => s.focusZone)
  const modal = useStore(s => s.modal)

  const setCursor = useStore(s => s.setCursor)
  const setFocus = useStore(s => s.setFocus)
  const updateBufferLine = useStore(s => s.updateBufferLine)
  const insertLine = useStore(s => s.insertLine)
  const deleteLine = useStore(s => s.deleteLine)
  const markModified = useStore(s => s.markModified)

  const isFocused = focusZone === 'editor' && !modal
  const buffer = activeTabId ? buffers[activeTabId] || [''] : null

  // Blinking cursor
  const [cursorVisible, setCursorVisible] = useState(true)
  useEffect(() => {
    if (!isFocused) return
    const interval = setInterval(() => setCursorVisible(v => !v), 530)
    return () => clearInterval(interval)
  }, [isFocused])

  // Calculate visible area based on terminal height
  const termHeight = process.stdout.rows || 40
  const editorHeight = Math.max(10, termHeight - 18) // reserve space for tab, output, status
  const [scrollOffset, setScrollOffset] = useState(0)

  // Keep cursor in view
  useEffect(() => {
    if (cursorLine < scrollOffset) {
      setScrollOffset(cursorLine)
    } else if (cursorLine >= scrollOffset + editorHeight) {
      setScrollOffset(cursorLine - editorHeight + 1)
    }
  }, [cursorLine, editorHeight])

  useInput((input, key) => {
    if (!isFocused || !buffer || !activeTabId) return

    // Escape — exit editor, go back to file tree
    if (key.escape) {
      setFocus('tree')
      return
    }

    // Arrow navigation
    if (key.upArrow) {
      const newLine = Math.max(0, cursorLine - 1)
      const newCol = Math.min(cursorCol, buffer[newLine]?.length || 0)
      setCursor(newLine, newCol)
      return
    }
    if (key.downArrow) {
      const newLine = Math.min(buffer.length - 1, cursorLine + 1)
      const newCol = Math.min(cursorCol, buffer[newLine]?.length || 0)
      setCursor(newLine, newCol)
      return
    }
    if (key.leftArrow) {
      if (cursorCol > 0) {
        setCursor(cursorLine, cursorCol - 1)
      } else if (cursorLine > 0) {
        setCursor(cursorLine - 1, buffer[cursorLine - 1]?.length || 0)
      }
      return
    }
    if (key.rightArrow) {
      const lineLen = buffer[cursorLine]?.length || 0
      if (cursorCol < lineLen) {
        setCursor(cursorLine, cursorCol + 1)
      } else if (cursorLine < buffer.length - 1) {
        setCursor(cursorLine + 1, 0)
      }
      return
    }

    // Enter — split line
    if (key.return) {
      const line = buffer[cursorLine] || ''
      const before = line.slice(0, cursorCol)
      const after = line.slice(cursorCol)
      updateBufferLine(activeTabId, cursorLine, before)
      insertLine(activeTabId, cursorLine + 1, after)
      setCursor(cursorLine + 1, 0)
      markModified(activeTabId)
      return
    }

    // Backspace
    if (key.backspace || key.delete) {
      if (cursorCol > 0) {
        const line = buffer[cursorLine] || ''
        const newLine = line.slice(0, cursorCol - 1) + line.slice(cursorCol)
        updateBufferLine(activeTabId, cursorLine, newLine)
        setCursor(cursorLine, cursorCol - 1)
        markModified(activeTabId)
      } else if (cursorLine > 0) {
        // Merge with previous line
        const prevLine = buffer[cursorLine - 1] || ''
        const currentLine = buffer[cursorLine] || ''
        updateBufferLine(activeTabId, cursorLine - 1, prevLine + currentLine)
        deleteLine(activeTabId, cursorLine)
        setCursor(cursorLine - 1, prevLine.length)
        markModified(activeTabId)
      }
      return
    }

    // Tab — insert 4 spaces (handled here to prevent focus cycling in app.tsx)
    if (key.tab) {
      const line = buffer[cursorLine] || ''
      const spaces = '    '
      const newLine = line.slice(0, cursorCol) + spaces + line.slice(cursorCol)
      updateBufferLine(activeTabId, cursorLine, newLine)
      setCursor(cursorLine, cursorCol + 4)
      markModified(activeTabId)
      return
    }

    // Regular character input
    if (input && !key.ctrl && !key.meta && input.length === 1) {
      const line = buffer[cursorLine] || ''
      const newLine = line.slice(0, cursorCol) + input + line.slice(cursorCol)
      updateBufferLine(activeTabId, cursorLine, newLine)
      setCursor(cursorLine, cursorCol + 1)
      markModified(activeTabId)
      return
    }
  }, { isActive: isFocused })

  if (!buffer) {
    return (
      <Box flexGrow={1} alignItems="center" justifyContent="center">
        <Box flexDirection="column" alignItems="center">
          <Text color={colors.gray}>
            {'   ╱╲'}
          </Text>
          <Text color={colors.gray}>
            {'  ╱  ╲'}
          </Text>
          <Text color={colors.gray}>
            {' ╱ 🐍 ╲'}
          </Text>
          <Text color={colors.gray}>
            {'╱______╲'}
          </Text>
          <Text> </Text>
          <Text color={colors.dimWhite} italic>Select a file to begin editing</Text>
          <Text color={colors.gray} italic>↑/↓ to navigate, Enter to open</Text>
        </Box>
      </Box>
    )
  }

  // Gutter width based on line count
  const gutterWidth = Math.max(3, String(buffer.length).length + 1)

  // Visible line range
  const visibleLines = buffer.slice(scrollOffset, scrollOffset + editorHeight)

  return (
    <Box flexDirection="column" flexGrow={1}>
      {visibleLines.map((line, i) => {
        const lineNum = scrollOffset + i
        const isCurrentLine = lineNum === cursorLine && isFocused
        const showCursor = isCurrentLine && cursorVisible

        return (
          <Box key={lineNum}>
            <Box width={gutterWidth} justifyContent="flex-end">
              <Text color={isCurrentLine ? colors.white : colors.gray}>
                {String(lineNum + 1).padStart(gutterWidth - 1)}
              </Text>
            </Box>
            <Text color={colors.border}> │ </Text>
            <SyntaxLine
              line={line}
              cursorCol={showCursor ? cursorCol : undefined}
              showCursor={showCursor}
            />
          </Box>
        )
      })}
      {/* Pad remaining lines */}
      {visibleLines.length < editorHeight &&
        Array.from({ length: editorHeight - visibleLines.length }).map((_, i) => (
          <Box key={`empty-${i}`}>
            <Box width={gutterWidth}>
              <Text color={colors.gray}>{' '.repeat(gutterWidth)}</Text>
            </Box>
            <Text color={colors.border}> │</Text>
          </Box>
        ))
      }
    </Box>
  )
}
