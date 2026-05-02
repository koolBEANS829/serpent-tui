// TreeSection.tsx — Collapsible section in the file tree
import React from 'react'
import { Box, Text } from 'ink'
import { colors } from '../../theme'

interface TreeSectionProps {
  title: string
  collapsed: boolean
  actions?: React.ReactElement
  children: React.ReactNode
}

export function TreeSection({ title, collapsed, actions, children }: TreeSectionProps): React.ReactElement {
  const chevron = collapsed ? '▸' : '▾'

  return (
    <Box flexDirection="column">
      <Box justifyContent="space-between" paddingLeft={1}>
        <Text>
          <Text color={colors.dimWhite}>{chevron}</Text>
          <Text color={colors.white} bold> {title}</Text>
        </Text>
        {actions && <Box>{actions}</Box>}
      </Box>

      {!collapsed && (
        <Box flexDirection="column" paddingLeft={1}>
          {children}
        </Box>
      )}
    </Box>
  )
}
