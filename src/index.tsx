#!/usr/bin/env node
// index.tsx — Entry point for the Serpent TUI
import { render } from 'ink'
import React from 'react'
import { App } from './app'
import { useStore } from './store'

// Optional CLI argument for workspace path
const args = process.argv.slice(2)
if (args[0]) {
  const path = await import('path')
  useStore.setState({ workspacePath: path.resolve(args[0]) })
}

render(React.createElement(App))
