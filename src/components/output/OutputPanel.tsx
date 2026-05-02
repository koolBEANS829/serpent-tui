// OutputPanel.tsx — Scrollable output panel below the editor
import React, { useState, useEffect } from 'react'
import { Box, Text } from 'ink'
import { colors } from '../../theme'
import { useStore } from '../../store'
import { OutputLineComponent } from './OutputLine'

const OUTPUT_HEIGHT = 10

export function OutputPanel(): React.ReactElement {
  const outputLines = useStore(s => s.outputLines)
  const focusZone = useStore(s => s.focusZone)
  const isFocused = focusZone === 'output'

  // Auto-scroll: show the last OUTPUT_HEIGHT lines
  const startIdx = Math.max(0, outputLines.length - OUTPUT_HEIGHT)
  const visibleLines = outputLines.slice(startIdx)

  return (
    <Box
      flexDirection="column"
      borderStyle="single"
      borderColor={isFocused ? colors.teal : colors.border}
      height={OUTPUT_HEIGHT + 2}
      width="100%"
    >
      <Box paddingLeft={1} paddingRight={1}>
        <Text color={colors.dimWhite} bold>output</Text>
        {outputLines.length > OUTPUT_HEIGHT && (
          <Text color={colors.gray}> ({outputLines.length} lines)</Text>
        )}
      </Box>

      <Box flexDirection="column" paddingLeft={1} paddingRight={1}>
        {visibleLines.length === 0 ? (
          <Text color={colors.gray}> No output yet. Press Ctrl+R to run.</Text>
        ) : (
          visibleLines.map((line, i) => (
            <OutputLineComponent key={startIdx + i} line={line} />
          ))
        )}
        {/* Pad remaining lines */}
        {visibleLines.length < OUTPUT_HEIGHT &&
          Array.from({ length: OUTPUT_HEIGHT - visibleLines.length }).map((_, i) => (
            <Text key={`pad-${i}`}> </Text>
          ))
        }
      </Box>
    </Box>
  )
}
