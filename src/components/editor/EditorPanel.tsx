// EditorPanel.tsx — Center panel containing tab bar, code editor, and autocomplete
import React from 'react'
import { Box } from 'ink'
import { colors } from '../../theme'
import { useStore } from '../../store'
import { TabBar } from './TabBar'
import { CodeEditor } from './CodeEditor'

export function EditorPanel(): React.ReactElement {
  const focusZone = useStore(s => s.focusZone)
  const isFocused = focusZone === 'editor'

  return (
    <Box
      flexDirection="column"
      flexGrow={1}
      borderStyle="single"
      borderColor={isFocused ? colors.teal : colors.border}
    >
      <TabBar />
      <CodeEditor />
    </Box>
  )
}
