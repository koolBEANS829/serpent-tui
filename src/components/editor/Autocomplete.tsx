// Autocomplete.tsx — UI shell for autocomplete dropdown (data wiring deferred)
import React from 'react'
import { Box, Text } from 'ink'
import { colors } from '../../theme'

interface AutocompleteEntry {
  name: string
  type: 'verb' | 'var' | 'kw'
  hint: string
}

interface AutocompleteProps {
  visible: boolean
  entries: AutocompleteEntry[]
  selectedIndex: number
}

const badgeColors: Record<string, string> = {
  verb: colors.teal,
  var: colors.amber,
  kw: colors.indigo,
}

export function Autocomplete({ visible, entries, selectedIndex }: AutocompleteProps): React.ReactElement | null {
  if (!visible || entries.length === 0) return null

  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      borderColor={colors.border}
      paddingLeft={1}
      paddingRight={1}
    >
      {entries.slice(0, 8).map((entry, i) => {
        const isSelected = i === selectedIndex
        return (
          <Box key={i} justifyContent="space-between" gap={2}>
            <Text>
              {isSelected ? <Text color={colors.teal}>▸ </Text> : '  '}
              <Text color={badgeColors[entry.type]} bold>[{entry.type}]</Text>
              <Text color={isSelected ? colors.white : colors.dimWhite}> {entry.name}</Text>
            </Text>
            <Text color={colors.gray} italic>{entry.hint}</Text>
          </Box>
        )
      })}
    </Box>
  )
}
