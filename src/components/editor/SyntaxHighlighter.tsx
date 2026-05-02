// SyntaxHighlighter.tsx — Tokenizes a Serpent source line into colored segments
import React from 'react'
import { Text } from 'ink'
import { syntaxColors, KEYWORDS } from '../../theme'

interface Token {
  text: string
  color: string
  bold?: boolean
  italic?: boolean
}

export function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = []
  let remaining = line
  
  while (remaining.length > 0) {
    // Comments — # to end of line
    const commentMatch = remaining.match(/^#.*/)
    if (commentMatch) {
      tokens.push({ text: commentMatch[0], color: syntaxColors.comment, italic: true })
      break
    }

    // Strings — "..."
    const stringMatch = remaining.match(/^"[^"]*"/)
    if (stringMatch) {
      tokens.push({ text: stringMatch[0], color: syntaxColors.string })
      remaining = remaining.slice(stringMatch[0].length)
      continue
    }

    // @variables
    const varMatch = remaining.match(/^@\w+/)
    if (varMatch) {
      tokens.push({ text: varMatch[0], color: syntaxColors.variable })
      remaining = remaining.slice(varMatch[0].length)
      continue
    }

    // ^ modifiers (^, ^!, ^~)
    const modMatch = remaining.match(/^\^[!~]?/)
    if (modMatch) {
      tokens.push({ text: modMatch[0], color: syntaxColors.modifier, bold: true })
      remaining = remaining.slice(modMatch[0].length)
      continue
    }

    // Numbers
    const numMatch = remaining.match(/^\d+(\.\d+)?/)
    if (numMatch) {
      tokens.push({ text: numMatch[0], color: syntaxColors.number })
      remaining = remaining.slice(numMatch[0].length)
      continue
    }

    // Whitespace
    const wsMatch = remaining.match(/^\s+/)
    if (wsMatch) {
      tokens.push({ text: wsMatch[0], color: syntaxColors.default })
      remaining = remaining.slice(wsMatch[0].length)
      continue
    }

    // Words — keywords get indigo, everything else gets teal (verb)
    const wordMatch = remaining.match(/^[a-zA-Z_]\w*/)
    if (wordMatch) {
      const word = wordMatch[0]
      const isKeyword = (KEYWORDS as readonly string[]).includes(word)
      tokens.push({
        text: word,
        color: isKeyword ? syntaxColors.keyword : syntaxColors.verb,
        bold: isKeyword,
      })
      remaining = remaining.slice(word.length)
      continue
    }

    // Punctuation / anything else
    tokens.push({ text: remaining[0], color: syntaxColors.default })
    remaining = remaining.slice(1)
  }

  return tokens
}

interface SyntaxLineProps {
  line: string
  cursorCol?: number
  showCursor?: boolean
}

export function SyntaxLine({ line, cursorCol, showCursor }: SyntaxLineProps): React.ReactElement {
  const tokens = tokenizeLine(line)

  if (!showCursor || cursorCol === undefined) {
    return (
      <Text>
        {tokens.map((t, i) => (
          <Text key={i} color={t.color} bold={t.bold} italic={t.italic}>{t.text}</Text>
        ))}
      </Text>
    )
  }

  // Render with cursor — we need to insert an inverse char at cursorCol
  const flatText = tokens.map(t => t.text).join('')
  const beforeCursor = flatText.slice(0, cursorCol)
  const cursorChar = flatText[cursorCol] || ' '
  const afterCursor = flatText.slice(cursorCol + 1)

  const beforeTokens = tokenizeLine(beforeCursor)
  const afterTokens = tokenizeLine(afterCursor)

  return (
    <Text>
      {beforeTokens.map((t, i) => (
        <Text key={`b${i}`} color={t.color} bold={t.bold} italic={t.italic}>{t.text}</Text>
      ))}
      <Text inverse bold>{cursorChar}</Text>
      {afterTokens.map((t, i) => (
        <Text key={`a${i}`} color={t.color} bold={t.bold} italic={t.italic}>{t.text}</Text>
      ))}
    </Text>
  )
}
