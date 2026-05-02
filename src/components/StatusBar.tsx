// StatusBar.tsx — Bottom status bar showing execution state, file type, and cursor position
import React from 'react'
import { Box, Text } from 'ink'
import { colors, fileTypeLabel } from '../theme'
import { useStore } from '../store'
import * as path from 'path'

export function StatusBar(): React.ReactElement {
  const status = useStore(s => s.status)
  const activeTabId = useStore(s => s.activeTabId)
  const cursorLine = useStore(s => s.cursorLine)
  const cursorCol = useStore(s => s.cursorCol)
  const globalsCount = useStore(s => s.globalsCount)
  const indexed = useStore(s => s.indexed)

  // Determine file type from active tab
  let fileType = ''
  if (activeTabId) {
    const ext = path.basename(activeTabId).split('.').pop() || ''
    fileType = fileTypeLabel[ext] || ext
  }

  const statusColor = status === 'ready' ? colors.green : colors.amber
  const statusLabel = status === 'ready' ? 'ready' : 'running'

  return (
    <Box
      borderStyle="single"
      borderColor={colors.border}
      paddingLeft={1}
      paddingRight={1}
      width="100%"
      justifyContent="space-between"
    >
      <Box gap={2}>
        <Text>
          <Text color={statusColor}>●</Text>
          <Text color={colors.dimWhite}> {statusLabel}</Text>
        </Text>

        {fileType && (
          <Text color={colors.dimWhite}>{fileType}</Text>
        )}

        <Text color={colors.dimWhite}>
          globals: <Text color={colors.amber}>{globalsCount}</Text>
        </Text>

        {indexed && (
          <Text color={colors.indigo}>⊛ indexed</Text>
        )}
      </Box>

      <Box>
        <Text color={colors.dimWhite}>
          Ln <Text color={colors.white}>{cursorLine + 1}</Text>
          , Col <Text color={colors.white}>{cursorCol + 1}</Text>
        </Text>
      </Box>
    </Box>
  )
}
