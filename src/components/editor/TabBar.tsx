// TabBar.tsx — Tab bar showing active file and action buttons
import React from 'react'
import { Box, Text } from 'ink'
import { colors } from '../../theme'
import { useStore } from '../../store'

export function TabBar(): React.ReactElement {
  const openTabs = useStore(s => s.openTabs)
  const activeTabId = useStore(s => s.activeTabId)

  const activeTab = openTabs.find(t => t.id === activeTabId)

  if (!activeTab) {
    return (
      <Box paddingLeft={1} paddingRight={1} justifyContent="space-between">
        <Text color={colors.gray} italic>No file open</Text>
        <Box gap={1}>
          <Text color={colors.gray}>▶</Text>
          <Text color={colors.gray}>⊛</Text>
        </Box>
      </Box>
    )
  }

  return (
    <Box paddingLeft={1} paddingRight={1} justifyContent="space-between">
      <Box gap={1}>
        <Text color={colors.white} bold>{activeTab.name}</Text>
        {activeTab.modified && <Text color={colors.amber}>●</Text>}
      </Box>
      <Box gap={2}>
        <Text color={colors.teal} bold>▶</Text>
        <Text color={colors.indigo}>⊛</Text>
      </Box>
    </Box>
  )
}
