// OutputLine.tsx — Single output line with color coding based on type
import React from 'react'
import { Text } from 'ink'
import { colors } from '../../theme'
import { OutputLine as OutputLineType } from '../../store'

const typeColors: Record<OutputLineType['type'], string> = {
  success: colors.teal,
  value: colors.amber,
  header: colors.indigo,
  skip: colors.gray,
  error: colors.red,
  info: colors.dimWhite,
}

interface OutputLineProps {
  line: OutputLineType
}

export function OutputLineComponent({ line }: OutputLineProps): React.ReactElement {
  return (
    <Text color={typeColors[line.type]}>{line.text}</Text>
  )
}
