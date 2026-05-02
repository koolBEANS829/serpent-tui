// FileEntry.tsx — Individual file entry in the tree with colored type icon
import React from 'react'
import { Box, Text } from 'ink'
import { colors, fileTypeColor } from '../../theme'
import { FileNode } from '../../store'

interface FileEntryProps {
  node: FileNode
  selected: boolean
  active: boolean
}

export function FileEntry({ node, selected, active }: FileEntryProps): React.ReactElement {
  const iconColor = fileTypeColor[node.type] || colors.dimWhite
  const textColor = active ? colors.white : colors.dimWhite

  // Truncate long names to fit in the tree panel
  const maxLen = 24
  const displayName = node.name.length > maxLen
    ? node.name.slice(0, maxLen - 1) + '…'
    : node.name

  return (
    <Box>
      <Text wrap="truncate">
        {selected ? <Text color={colors.teal}>{'▸ '}</Text> : '  '}
        <Text color={iconColor}>◆</Text>
        <Text color={textColor} bold={active}> {displayName}</Text>
      </Text>
    </Box>
  )
}

