// NewItemModal.tsx — Inline text input for creating new files or folders
import React, { useState } from 'react'
import { Box, Text, useInput } from 'ink'
import { colors } from '../../theme'
import { useStore } from '../../store'
import * as fs from 'fs'
import * as path from 'path'

export function NewItemModal(): React.ReactElement | null {
  const modal = useStore(s => s.modal)
  const hideModal = useStore(s => s.hideModal)
  const activeFolder = useStore(s => s.activeFolder)
  const loadWorkspace = useStore(s => s.loadWorkspace)
  const [value, setValue] = useState('')

  useInput((input, key) => {
    if (!modal) return

    if (key.escape) {
      hideModal()
      setValue('')
      return
    }

    if (key.return) {
      if (value.trim()) {
        const targetPath = path.join(activeFolder, value.trim())
        try {
          if (modal.type === 'folder') {
            fs.mkdirSync(targetPath, { recursive: true })
          } else {
            fs.writeFileSync(targetPath, '', 'utf8')
          }
          loadWorkspace()
        } catch { /* silently fail */ }
      }
      hideModal()
      setValue('')
      return
    }

    if (key.backspace || key.delete) {
      setValue(v => v.slice(0, -1))
      return
    }

    if (input && !key.ctrl && !key.meta) {
      setValue(v => v + input)
    }
  }, { isActive: !!modal })

  if (!modal) return null

  const label = modal.type === 'file' ? 'New file' : 'New folder'

  return (
    <Box
      borderStyle="round"
      borderColor={colors.teal}
      paddingLeft={1}
      paddingRight={1}
      flexDirection="column"
    >
      <Text color={colors.teal} bold>{label}</Text>
      <Box>
        <Text color={colors.dimWhite}>{'> '}</Text>
        <Text color={colors.white}>{value}</Text>
        <Text inverse bold> </Text>
      </Box>
      <Text color={colors.gray} italic>Enter to confirm, Esc to cancel</Text>
    </Box>
  )
}
