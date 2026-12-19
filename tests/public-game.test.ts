import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'
import * as live from '../lib/live.ts'

const require = createRequire(import.meta.url)
function load<T>(file: string, context: object) {
  const source = readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    fileName: file, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  })
  const exports = {}
  runInNewContext(outputText, { exports, require, URLSearchParams, ...context })
  return exports as T
}

test('every response containing player data bypasses the website cache', async () => {
  const calls: (RequestInit & { next?: unknown })[] = []
  const api = load<typeof import('../lib/api.ts')>('lib/api.ts', {
    process: { env: { SHOTCLOCK_API_URL: 'https://example.test' } },
    fetch: async (_url: string, options: RequestInit) => { calls.push(options); return Response.json({}) },
  })
  await api.getPlayerStats('league', 'season')
  await api.getTeam('league', 'season', 'team')
  await api.getGameDetail('league', 'season', 'game')
  for (const request of calls) {
    assert.equal(request.cache, 'no-store')
    assert.equal(request.next, undefined)
  }
  await api.getStats('league', 'season')
  assert.ok(calls[3].next)
})

test('manual results and forfeits never render roster placeholders, a box score or empty history', () => {
  const { LiveGame } = load<{ LiveGame: ComponentType<{ initial: object; teamHrefs: object }> }>('components/live-game.tsx', {
    require: (name: string) => {
      if (name === 'next/navigation') return { useRouter: () => ({}) }
      if (name === '@/lib/live') return live
      if (name === '@/lib/utils') return { cn: () => '' }
      if (name.startsWith('@/')) return { PlayerDataRefresh: () => null }
      return require(name)
    },
  })
  const zero = { name: 'Zero line', rosterId: 'r', jersey: null, points: 0, assists: 0, rebounds: 0, blocks: 0, steals: 0, turnovers: 0, fouls: 0 }
  const render = (scoredLive: boolean, forfeit: string | null) => renderToStaticMarkup(createElement(LiveGame, {
    initial: {
      status: 'completed', gameId: 'game', live: scoredLive, forfeit, version: 0, plays: [],
      finalScore: { home: 20, away: 0 }, home: { name: 'Home', score: 0, players: [zero] }, away: { name: 'Away', score: 0, players: [] },
    }, teamHrefs: {},
  }))
  for (const forfeit of [null, 'away']) {
    const html = render(false, forfeit)
    assert.match(html, forfeit ? /Home won by forfeit/ : /entered manually/)
    assert.match(html, />20</)
    assert.doesNotMatch(html, /Zero line|<table|Last plays|Plays appear/)
  }
  const completed = render(true, null)
  assert.match(completed, /Zero line/)
  assert.doesNotMatch(completed, /Last plays|Plays appear/)
})
