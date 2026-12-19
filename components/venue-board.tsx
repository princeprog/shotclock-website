'use client'

import { useEffect, useState, type CSSProperties } from 'react'
import { MaximizeIcon, MinimizeIcon } from 'lucide-react'
import type { LiveGameState, LiveSide } from '@/lib/api'
import { boardInstant, boardReading, boardStatus, digits, type VenueTime } from '@/lib/venue-time'
import styles from './venue-board.module.css'

// Players appear by jersey number only. Older API responses have no player list.
type BoardPlayer={jersey:number|null;points:number;fouls:number}
type Side=Pick<LiveSide,'name'|'score'|'teamFouls'|'inBonus'|'timeouts'> & {players?:BoardPlayer[]}
type Board=Pick<LiveGameState,'status'|'version'|'timing'|'period'|'format'|'finalScore'> & {leagueName:string;seasonName:string;home:Side;away:Side}
type Reading={board:Board;received:number;offset:number}

function useVenue(id:string){
 const [data,setData]=useState<Reading|null>(null)
 const [message,setMessage]=useState('Connecting to game…')
 const [stale,setStale]=useState(false)
 useEffect(()=>{
  let stopped=false, source:EventSource|undefined, last=0, pending=false, final=false, revision=0
  const base='/api/scoreboard/'+id
  const url=base+(location.search.includes('public=1')?'?public=1':'?venue=1')
  const controller=new AbortController()
  function unavailable(){
    stopped=true;source?.close();setData(null);setMessage('Display unavailable. Ask the operator for a new pairing link.')
  }
  function receive(board:Board, delay=0){
    if(stopped)return
    revision++
    const received=performance.now()
    last=received
    setStale(false)
    setData(old=>old&&old.board.version>board.version?old:{board,received,offset:(board.timing?.serverNow??0)+delay-received})
    final=board.status==='completed'
    if(final)source?.close()
  }
  async function refresh(){
    if(pending||stopped)return
    pending=true
    const started=revision
    const sent=performance.now()
    try{
      const res=await fetch(url,{cache:'no-store',signal:controller.signal})
      if([401,403,404].includes(res.status)){unavailable();return}
      if(!res.ok)throw Error()
      const next=await res.json()
      // A stream update may already have removed a jersey at this version.
      if(started===revision)receive(next,Math.min(500,(performance.now()-sent)/2))
    }catch{if(!stopped){setStale(true);setMessage('Connection interrupted. Retrying…')}}
    finally{pending=false}
  }
  async function connect(){
    const code=new URLSearchParams(location.hash.slice(1)).get('pair')
    if(code){
      // Defer consumption until the committed effect, including development Strict Mode.
      await Promise.resolve()
      if(stopped)return
      history.replaceState(history.state,'',location.pathname)
      try{
        const res=await fetch(base,{method:'POST',headers:{'Content-Type':'application/json','X-Requested-With':'Shotclock'},body:JSON.stringify({code}),signal:controller.signal})
        if(!res.ok)throw Error()
      }catch{if(!stopped)unavailable();return}
    }
    await refresh()
    if(stopped||final)return
    source=new EventSource(url+'&stream=1')
    source.addEventListener('snapshot',event=>receive(JSON.parse(event.data)))
    source.addEventListener('ping',event=>{
      last=performance.now()
      setStale(false)
      const stamp=Number(event.data)
      if(stamp) setData(old=>old?{...old,offset:stamp-last}:null)
    })
    source.onerror=()=>{if(!stopped&&!final){setStale(true);void refresh()}}
  }
  const wake=()=>{if(!document.hidden)void refresh()}
  void connect()
  const interval=setInterval(()=>{
    if(stopped||document.hidden||performance.now()-last<11000)return
    // A final result can still lose player publication permission.
    if(!final)setStale(true)
    void refresh()
  },4000)
  window.addEventListener('online',wake)
  document.addEventListener('visibilitychange',wake)
  return ()=>{stopped=true;source?.close();controller.abort();clearInterval(interval);window.removeEventListener('online',wake);document.removeEventListener('visibilitychange',wake)}
 },[id])
 return {data,message,stale}
}

export function VenueBoard({id}:{id:string}){
 const {data,message,stale}=useVenue(id)
 const [full,setFull]=useState(false)
 const [hint,setHint]=useState('')
 useEffect(()=>{
   let lock:WakeLockSentinel|undefined,closed=false
   async function wake(){
     if(document.hidden||!navigator.wakeLock)return
     try{const next=await navigator.wakeLock.request('screen');if(closed)await next.release();else lock=next}catch{}
   }
   const change=()=>setFull(!!document.fullscreenElement)
   void wake()
   document.addEventListener('visibilitychange',wake)
   document.addEventListener('fullscreenchange',change)
   return ()=>{closed=true;void lock?.release();document.removeEventListener('visibilitychange',wake);document.removeEventListener('fullscreenchange',change)}
 },[])
 async function toggle(){
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
   catch{setHint('Fullscreen unavailable. Use the browser’s fullscreen controls.')}
 }
 if(!data)return <main className={styles.empty}><span className={styles.brand}><i aria-hidden="true"/>Shotclock</span><p role="status">{message}</p></main>
 const notice=stale?'Connection lost · display out of sync':data.board.timing?.operatorOffline&&data.board.status!=='completed'?'Clock operator offline · clocks stopped until they reconnect':hint
 return <BoardView board={data.board} offset={data.offset} notice={notice} alert={stale} full={full} onToggle={toggle}/>
}

// A fifth personal foul disqualifies a player, as in the scoring console.
const FOUL_LIMIT=5

// The board itself, kept separate from the live connection so every game state renders the same way.
export function BoardView({board,offset,notice,alert,full,onToggle}:{board:Board;offset:number;notice:string;alert:boolean;full:boolean;onToggle:()=>void}){
 const done=board.status==='completed'
 const live=board.status==='live'
 const score=(side:'home'|'away')=>done?board.finalScore?.[side]??board[side].score:board[side].score
 const possession=live?board.timing?.possession??null:null
 const period=done?'F':board.status==='scheduled'?'1':board.period>board.format.periodCount?'OT':String(board.period)
 return <main className={styles.board} data-status={board.status}>
  <h1 className={styles.srOnly}>{board.leagueName}, {board.seasonName}: {board.home.name} {score('home')}, {board.away.name} {score('away')}</h1>
  <button type="button" className={styles.fullscreen} aria-label={full?'Exit fullscreen':'Enter fullscreen'} onClick={onToggle}>{full?<MinimizeIcon aria-hidden="true"/>:<MaximizeIcon aria-hidden="true"/>}</button>
  <Roster side="home" team={board.home} stale={alert}/>
  <section className={styles.center} aria-label="Score and time">
   <div className={styles.scores}>
    {(['home','away'] as const).map(side=><div key={side} className={styles.team}>
     <h2 className={styles.name} title={board[side].name}>{board[side].name}</h2>
     <div className={styles.module}><span className={styles.led} aria-label={`${board[side].name} ${score(side)} points`}>{score(side)}</span></div>
    </div>)}
   </div>
   <div className={styles.row}>
    <Arrow on={possession==='home'} label="Home possession"/>
    <TeamFouls team={board.home} live={live}/>
    <Timeouts used={board.home.timeouts}/>
    <div className={styles.cell}><span className={styles.label}>Period</span><div className={styles.box} data-size="period"><span className={styles.led}>{period}</span></div></div>
    <Timeouts used={board.away.timeouts}/>
    <TeamFouls team={board.away} live={live}/>
    <Arrow on={possession==='away'} label="Away possession"/>
   </div>
   {live&&board.timing?<ClockFace timing={board.timing} offset={offset}/>
     :<div className={styles.clocks}><div className={styles.module} data-size="clock">{!done&&<span className={styles.state}>{board.status==='scheduled'?'Pre-game':'No game clock'}</span>}<span className={styles.led} data-dim={!done||undefined}>{done?'FINAL':board.status==='scheduled'?`${String(board.format.periodMinutes).padStart(2,'0')}:00`:'--:--'}</span></div></div>}
  </section>
  <Roster side="away" team={board.away} stale={alert}/>
  <p className={styles.notice} data-tone={alert?'alert':notice?'info':undefined} role="status">{notice}</p>
 </main>
}

function Roster({side,team,stale}:{side:'home'|'away';team:Side;stale:boolean}){
 const players=stale?[]:team.players??[]
 // Like a fixed scoreboard panel, both columns show at least twelve rows so they line up.
 const rows=Math.max(12,players.length)
 return <section className={styles.roster} data-side={side} data-empty={!players.length||undefined} style={{'--rows':rows} as CSSProperties}>
  <table aria-label={`${team.name} players`}>
   <thead><tr><th scope="col">No</th><th scope="col">Fouls</th><th scope="col">Pts</th></tr></thead>
   <tbody>{players.map((player,index)=><tr key={index}>
    <th scope="row" className={styles.jersey}>{player.jersey??'–'}</th>
    <td><span className={styles.lamps} role="img" aria-label={`${player.fouls} ${player.fouls===1?'foul':'fouls'}`}>{Array.from({length:FOUL_LIMIT},(_,i)=><i key={i} data-on={i<player.fouls||undefined} data-last={i===FOUL_LIMIT-1||undefined}/>)}</span></td>
    <td className={styles.points}>{player.points}</td>
   </tr>)}{Array.from({length:players.length?rows-players.length:0},(_,i)=><tr key={'blank'+i} aria-hidden="true"><td colSpan={3}/></tr>)}</tbody>
  </table>
  {!players.length&&<p className={styles.none}>No roster</p>}
 </section>
}

function TeamFouls({team,live}:{team:Side;live:boolean}){
 return <div className={styles.cell}>
  <span className={styles.label}>Fouls</span>
  <div className={styles.box}><span className={styles.led}>{team.teamFouls}</span></div>
  <span className={styles.bonus} data-on={(live&&team.inBonus)||undefined}>Bonus</span>
 </div>
}

function Timeouts({used}:{used:number}){
 return <div className={styles.cell}>
  <span className={styles.label}>Time out</span>
  <span className={styles.lamps} data-kind="timeout" role="img" aria-label={`${used} ${used===1?'timeout':'timeouts'} used`}>{Array.from({length:Math.max(3,used)},(_,i)=><i key={i} data-on={i<used||undefined}/>)}</span>
  <span className={styles.bonus} aria-hidden="true"/>
 </div>
}

function Arrow({on,label}:{on:boolean;label:string}){
 return <span className={styles.arrow} data-on={on||undefined} role="img" aria-label={on?label:undefined} aria-hidden={on?undefined:true}/>
}

function ClockFace({timing,offset}:{timing:VenueTime;offset:number}){
 const [tick,setTick]=useState(()=>performance.now())
 const value=boardReading(timing,boardInstant(timing,tick+offset))
 const status=boardStatus(timing,value)
 const ticking=!timing.operatorOffline&&((value.game>0&&timing.game.since!==null)||(!!value.timeout&&timing.timeout?.since!=null))
 useEffect(()=>{
   if(!ticking)return
   const timer=setInterval(()=>setTick(performance.now()),80)
   return()=>clearInterval(timer)
 },[ticking])
 return <div className={styles.clocks} data-offline={timing.operatorOffline||undefined}>
  <div className={styles.module} data-size="clock">
   <span className={styles.state} data-state={status} role="status">{status}</span>
   <span role="timer" aria-label="Game clock" className={styles.led}>{digits(value.game)}</span>
  </div>
  {!!value.timeout
    ? <div className={styles.module} data-size="shot" data-kind="timeout"><span className={styles.state}>Timeout</span><span role="timer" aria-label="Timeout" className={styles.led}>{digits(value.timeout)}</span></div>
    : value.shot!==null&&<div className={styles.module} data-size="shot" data-expired={value.shot===0||undefined} data-urgent={(status==='Running'&&value.shot<=5000)||undefined}>
        <span className={styles.state}>Shot clock</span><span role="timer" aria-label="Shot clock" className={styles.led}>{digits(value.shot,true)}</span>
      </div>}
 </div>
}
