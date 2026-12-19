import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clockRemaining, currentGame, describePlay, formatClock, hasScoringHistory, periodLabel, scoreboardTotals } from '../lib/live.ts'

test('live clock and periods read like a scoreboard', () => {
  assert.equal(formatClock(600000), '10:00')
  assert.equal(formatClock(59999), '59.9')
  assert.equal(periodLabel(3, 4), 'Q3')
  assert.equal(periodLabel(2, 2), 'H2')
  assert.equal(periodLabel(5, 4), 'OT')
  assert.equal(clockRemaining({ remainingMs: 10000, running: true }, 1000, 4000), 7000)
  assert.equal(clockRemaining({ remainingMs: 10000, running: false }, 1000, 4000), 10000)
  assert.equal(describePlay({ kind: 'points', points: 3, player: 'Ana Cruz' }), 'Ana Cruz · 3 points')
  assert.equal(describePlay({ kind: 'timeout', points: null, player: null }), 'Timeout')
})

test('the box score uses the recorded result when a game is final', () => {
  const snapshot = { home: { score: 5 }, away: { score: 3 }, finalScore: { home: 0, away: 20 } }
  assert.deepEqual(scoreboardTotals({ ...snapshot, status: 'completed' }), { home: 0, away: 20 })
  assert.deepEqual(scoreboardTotals({ ...snapshot, status: 'live' }), { home: 5, away: 3 })
  assert.deepEqual(scoreboardTotals({ ...snapshot, status: 'completed', finalScore: null }), { home: 5, away: 3 })
})

test('only live-scored games have individual statistics, regardless of the points scored', () => {
  assert.equal(hasScoringHistory({ status: 'completed', live: false, forfeit: null }), false)
  assert.equal(hasScoringHistory({ status: 'completed', live: true, forfeit: 'away' }), false)
  assert.equal(hasScoringHistory({ status: 'scheduled', live: false, forfeit: null }), false)
  assert.equal(hasScoringHistory({ status: 'completed', live: true, forfeit: null }), true)
  assert.equal(hasScoringHistory({ status: 'live', live: true, forfeit: null }), true)
})

test('same-version updates and server refreshes can each remove consented players', () => {
  const initial = { gameId: 'game', version: 7, players: ['visible'] }
  const hidden: typeof initial = { ...initial, players: [] }
  assert.equal(currentGame(initial, { initial, game: hidden }), hidden)
  assert.equal(currentGame(hidden, { initial, game: initial }), hidden)
  assert.equal(currentGame(hidden, { initial: hidden, game: { ...initial, version: 6 } }), hidden)
  assert.equal(currentGame(hidden, { initial: hidden, game: { ...initial, gameId: 'other' } }), hidden)
})
