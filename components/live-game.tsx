'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AwardIcon } from 'lucide-react'
import type { LiveGameState, LiveSide } from '@/lib/api'
import { currentGame, describePlay, formatClock, hasScoringHistory, periodLabel, scoreboardTotals } from '@/lib/live'
import { boardReading, digits, type VenueTime } from '@/lib/venue-time'
import { PlayerDataRefresh } from '@/components/player-data-refresh'
import { When } from '@/components/when'
import { cn } from '@/lib/utils'

// A live game updates over Server-Sent Events. If the stream keeps failing, the page refreshes every 15 seconds instead.
export function LiveGame({ initial, teamHrefs }: { initial: LiveGameState; teamHrefs: { [seasonTeamId: string]: string } }) {
  const router = useRouter()
  const [interruption, setInterruption] = useState<LiveGameState | null>(null)
  const [streamed, setStreamed] = useState<{ initial: LiveGameState; game: LiveGameState } | null>(null)
  const game = currentGame(initial, streamed)
  const interrupted = interruption === initial

  useEffect(() => {
    if (initial.status !== 'live') return
    let failures = 0
    let stopped = false
    let poll: ReturnType<typeof setInterval> | undefined
    const source = new EventSource(`/api/live/${initial.gameId}`)
    source.addEventListener('snapshot', (event) => {
      if (stopped) return
      failures = 0
      const next = JSON.parse((event as MessageEvent<string>).data) as LiveGameState
      setInterruption(null)
      setStreamed(old => old?.initial === initial && old.game.version > next.version ? old : { initial, game: next })
      if (next.status === 'completed') { source.close(); router.refresh() }
    })
    source.onerror = () => {
      if (stopped) return
      setInterruption(initial)
      failures += 1
      if (failures < 3 || poll) return
      source.close()
      poll = setInterval(() => { if (!document.hidden) router.refresh() }, 15_000)
    }
    const resume = () => { if (!document.hidden && failures) router.refresh() }
    document.addEventListener('visibilitychange', resume)
    return () => {
      stopped = true
      source.close()
      clearInterval(poll)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [initial, router])

  const scores = scoreboardTotals(game)
  const history = hasScoringHistory(game)
  const showPlayers = history && !interrupted && (game.home.players.length > 0 || game.away.players.length > 0)
  const plays = game.plays.filter((play) => !play.voided && play.kind !== 'period_end')
  const teamName = (id: string | null) => id === game.home.seasonTeamId ? game.home.name : game.away.name
  return (
    <div className="space-y-3.5">
      <section aria-label="Scoreboard" className="match-board grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 p-5 sm:p-7">
        <Score live={game.status === 'live'} side={game.home} score={scores.home} href={game.home.seasonTeamId ? teamHrefs[game.home.seasonTeamId] : undefined} lost={game.status === 'completed' && scores.home < scores.away} />
        <div className="flex flex-col items-center gap-1.5 text-center">
          {game.status === 'live' ? <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-loss px-2.5 py-0.5 text-xs font-bold text-white"><span aria-hidden="true" className="size-1.5 rounded-full bg-white" />LIVE</span>
            <span className="text-sm font-semibold text-muted-foreground">{periodLabel(game.period, game.format.periodCount)}</span>
          </> : game.status === 'completed' ? <span className="rounded-full bg-wash px-3 py-1 text-xs font-bold text-ink">{game.forfeit ? 'Forfeit' : 'Final'}</span>
            : <span className="text-sm text-muted-foreground">{game.scheduledAt ? <When iso={game.scheduledAt} timeZone={game.timeZone} /> : 'Time to be set'}</span>}
        </div>
        <Score live={game.status === 'live'} side={game.away} score={scores.away} align="end" href={game.away.seasonTeamId ? teamHrefs[game.away.seasonTeamId] : undefined} lost={game.status === 'completed' && scores.away < scores.home} />
      </section>
      {game.status !== 'scheduled' && <div className="flex flex-wrap items-center justify-between gap-3 px-2 text-sm">
        {game.status==='live'&&game.timing&&<CourtsideTime value={game.timing} home={game.home.name} away={game.away.name}/>}
        {interrupted&&game.status==='live'&&<span role="status">Reconnecting · check venue time</span>}
        <Link className="ml-auto font-semibold underline underline-offset-4" href={'/scoreboard/'+game.gameId+'?public=1'}>Fullscreen scoreboard</Link>
      </div>}
      {game.status === 'scheduled' ? <p className="tile px-5 py-8 text-center text-muted-foreground">This game hasn’t started. Check back at tip-off.</p> : !history ? (
        <p className="tile px-5 py-6 text-center text-muted-foreground">{game.forfeit
          ? `${game.forfeit === 'home' ? game.away.name : game.home.name} won by forfeit.`
          : 'The final score was entered manually. No box score was recorded.'}</p>
      ) : <>
        {game.status === 'completed' && showPlayers && <PlayerDataRefresh />}
        {showPlayers && <div className="grid gap-3.5 lg:grid-cols-2">
          {game.status === 'completed' && game.bestPlayer && <BestPlayer player={game.bestPlayer} />}
          {game.home.players.length > 0 && <BoxScore side={game.home} bestRosterId={game.bestPlayer?.rosterId} />}
          {game.away.players.length > 0 && <BoxScore side={game.away} bestRosterId={game.bestPlayer?.rosterId} />}
          <p className="px-1 text-xs text-muted-foreground lg:col-span-2">Player rows require publication consent. Team totals include every play.</p>
        </div>}
        {(plays.length > 0 || game.status === 'live') && <section aria-labelledby="plays" className="tile overflow-hidden pt-4">
          <h2 id="plays" className="section-title px-5">{game.status === 'live' ? 'Latest plays' : 'Last plays'}</h2>
          {plays.length ? <ul className="mt-1 divide-y divide-line">{plays.slice(0, 15).map((play) => (
            <li key={play.id} className="flex items-center gap-4 px-5 py-2.5 text-sm">
              <span className="w-20 shrink-0 font-mono text-xs text-muted-foreground tabular">{periodLabel(play.period, game.format.periodCount)} {play.clockMs !== null ? formatClock(play.clockMs) : ''}</span>
              <span className="min-w-0 flex-1 truncate text-ink">{describePlay(interrupted ? { ...play, player: null } : play)}</span>
              <span className="shrink-0 truncate text-muted-foreground">{teamName(play.seasonTeamId)}</span>
            </li>
          ))}</ul> : <p className="px-5 py-6 text-muted-foreground">Plays appear here as they happen.</p>}
        </section>}
      </>}
    </div>
  )
}

function Score({ live, side, score, align = 'start', href, lost }: { live: boolean; side: LiveSide; score: number; align?: 'start' | 'end'; href?: string; lost: boolean }) {
  const name = <span className="truncate">{side.name}</span>
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', align === 'end' && 'items-end text-right')}>
      <span className="max-w-full truncate text-base font-semibold text-ink sm:text-lg">{href ? <Link href={href} className="hover:underline">{name}</Link> : name}</span>
      <span className={cn('game-score tabular', lost ? 'text-muted-foreground' : 'text-ink')}>{score}</span>
      {live && <span className="text-xs text-muted-foreground">Fouls {side.teamFouls} · TO used {side.timeouts}</span>}
      {side.inBonus && <span className="text-xs font-semibold text-loss">Bonus</span>}
    </div>
  )
}

// The winning team's best player, picked when the game finished.
function BestPlayer({ player }: { player: NonNullable<LiveGameState['bestPlayer']> }) {
  const stats = [['PTS', player.points], ['REB', player.rebounds], ['AST', player.assists], ['STL', player.steals], ['BLK', player.blocks]] as const
  return (
    <section aria-labelledby="best-player" className="tile flex flex-wrap items-center gap-x-6 gap-y-4 p-5 lg:col-span-2">
      <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-orange-wash text-orange-ink"><AwardIcon className="size-6" /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h2 id="best-player" className="text-[0.8125rem] font-semibold text-muted-foreground">Best player</h2>
        <p className="truncate text-lg font-bold text-ink">{player.name}{player.jersey !== null && <span className="ml-2 font-mono text-sm font-normal text-muted-foreground">#{player.jersey}</span>}</p>
        <p className="truncate text-sm text-muted-foreground">{player.teamName}</p>
      </div>
      <dl className="flex gap-5">{stats.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse items-center gap-0.5">
          <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
          <dd className="text-xl font-extrabold tabular text-ink">{value}</dd>
        </div>
      ))}</dl>
    </section>
  )
}

function BoxScore({ side, bestRosterId }: { side: LiveSide; bestRosterId?: string }) {
  return (
    <section aria-label={`${side.name} box score`} className="tile overflow-hidden pt-4">
      <h2 className="section-title px-5">{side.name}</h2>
      <div role="region" aria-label={`${side.name} player statistics`} tabIndex={0} className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-sm">
          <caption className="sr-only">{side.name} box score</caption>
          <thead><tr className="border-b border-line text-xs text-muted-foreground">
            <th scope="col" className="py-2 pl-5 text-left font-semibold">Player</th>
            {['PTS', 'REB', 'AST', 'STL', 'BLK', 'TO', 'PF'].map((label) => <th key={label} scope="col" className="w-11 py-2 text-right font-semibold last:pr-5">{label}</th>)}
          </tr></thead>
          <tbody className="divide-y divide-line">{side.players.map((player) => (
            <tr key={player.rosterId}>
              <th scope="row" className="sticky left-0 max-w-0 truncate bg-surface py-2 pl-5 text-left font-normal text-ink">{player.jersey !== null && <span className="mr-2 font-mono text-xs text-muted-foreground">#{player.jersey}</span>}{player.name}{player.rosterId === bestRosterId && <><AwardIcon aria-hidden="true" className="ml-1.5 inline size-3.5 align-[-2px] text-orange" /><span className="sr-only"> (best player)</span></>}</th>
              {[player.points, player.rebounds, player.assists, player.steals, player.blocks, player.turnovers, player.fouls].map((value, index) => <td key={index} className={cn('py-2 text-right tabular last:pr-5', index === 0 ? 'font-semibold text-ink' : 'text-muted-foreground')}>{value}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  )
}

function CourtsideTime({value,home,away}:{value:VenueTime;home:string;away:string}){
 const [now,setNow]=useState(value.serverNow)
 useEffect(()=>{
   const start=performance.now()
   const tick=()=>setNow(value.serverNow+performance.now()-start)
   const timer=setInterval(tick,100)
   return ()=>clearInterval(timer)
 },[value])
 const time=boardReading(value,now)
 return <div className="flex flex-wrap items-center gap-4 font-semibold tabular-nums">
   <span>Game {digits(time.game)}</span>
   {time.shot!==null&&<span>Shot {digits(time.shot,true)}</span>}
   {!!time.timeout&&<span>Timeout {digits(time.timeout)}</span>}
   {value.possession&&<span>Possession · {value.possession==='home'?home:away}</span>}
   {value.operatorOffline&&<span>Operator offline</span>}
 </div>
}
