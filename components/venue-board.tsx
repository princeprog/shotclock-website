'use client'

import { useEffect, useState } from 'react'
import { MaximizeIcon, MinimizeIcon } from 'lucide-react'
import { periodLabel } from '@/lib/live'
import type { LiveGameState, LiveSide } from '@/lib/api'
import { boardReading, boardStatus, digits, type VenueTime } from '@/lib/venue-time'
import styles from './venue-board.module.css'

type Side=Pick<LiveSide,'name'|'score'|'teamFouls'|'inBonus'|'timeouts'>
type Board=Pick<LiveGameState,'status'|'version'|'timing'|'period'|'format'|'finalScore'> & {leagueName:string;seasonName:string;home:Side;away:Side}
type Reading={board:Board;received:number;offset:number}

function useVenue(id:string){
 const [data,setData]=useState<Reading|null>(null)
 const [message,setMessage]=useState('Connecting to game…')
 const [stale,setStale]=useState(false)
 useEffect(()=>{
  let stopped=false, source:EventSource|undefined, last=0, pending=false, final=false
  const base='/api/scoreboard/'+id
  const url=base+(location.search.includes('public=1')?'?public=1':'?venue=1')
  const controller=new AbortController()
  function unavailable(){
    stopped=true;source?.close();setData(null);setMessage('Display unavailable. Ask the operator for a new pairing link.')
  }
  function receive(board:Board, delay=0){
    if(stopped)return
    const received=performance.now()
    last=received
    setStale(false)
    setData(old=>old&&old.board.version>board.version?old:{board,received,offset:(board.timing?.serverNow??0)+delay-received})
    if(board.status==='completed'){final=true;source?.close()}
  }
  async function refresh(){
    if(pending||stopped||final)return
    pending=true
    const sent=performance.now()
    try{
      const res=await fetch(url,{cache:'no-store',signal:controller.signal})
      if([401,403,404].includes(res.status)){unavailable();return}
      if(!res.ok)throw Error()
      receive(await res.json(),Math.min(500,(performance.now()-sent)/2))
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
    if(stopped||final||performance.now()-last<11000)return
    setStale(true);void refresh()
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
 const notice=stale?'Connection lost · display out of sync':data.board.timing?.operatorOffline&&data.board.status!=='completed'?'Operator offline · check venue time':hint
 return <BoardView board={data.board} offset={data.offset} notice={notice} alert={stale} full={full} onToggle={toggle}/>
}

// The board itself, kept separate from the live connection so every game state renders the same way.
export function BoardView({board,offset,notice,alert,full,onToggle}:{board:Board;offset:number;notice:string;alert:boolean;full:boolean;onToggle:()=>void}){
 const done=board.status==='completed'
 const score=(side:'home'|'away')=>done?board.finalScore?.[side]??board[side].score:board[side].score
 const winner=done&&score('home')!==score('away')?(score('home')>score('away')?'home':'away'):null
 const possession=!done?board.timing?.possession??null:null
 return <main className={styles.board} data-status={board.status}>
  <header className={styles.top}>
    <span className={styles.brand}><i aria-hidden="true"/>Shotclock</span>
    <h1 className={styles.title}>{board.leagueName}<span>{board.seasonName}</span></h1>
    <button type="button" className={styles.fullscreen} aria-label={full?'Exit fullscreen':'Enter fullscreen'} onClick={onToggle}>{full?<MinimizeIcon aria-hidden="true"/>:<MaximizeIcon aria-hidden="true"/>}</button>
  </header>
  <div className={styles.stage}>
   {(['home','away'] as const).map(side=><TeamPanel key={side} side={side} team={board[side]} score={score(side)} bonus={board[side].inBonus&&!done} dim={!!winner&&winner!==side}/>)}
   <section className={styles.center} aria-label="Game time">
    <div className={styles.period}>{done?'Final':board.status==='scheduled'?'Pre-game':periodLabel(board.period,board.format.periodCount)}</div>
    {board.status==='live'&&board.timing?<ClockFace timing={board.timing} offset={offset}/>
      :<p className={styles.caption}>{done?(winner?`${board[winner].name} win`:'Tied'):board.status==='scheduled'?'Waiting for tip-off':'Live'}</p>}
    {possession&&<div className={styles.possession} data-side={possession} role="status">
      <span aria-hidden="true" className={styles.arrow} data-on={possession==='home'||undefined}/>
      <span>Possession<span className={styles.srOnly}>: {board[possession].name}</span></span>
      <span aria-hidden="true" className={styles.arrow} data-on={possession==='away'||undefined}/>
    </div>}
   </section>
  </div>
  <footer className={styles.notice} data-tone={alert?'alert':notice?'info':undefined} role="status">{notice}</footer>
 </main>
}

function TeamPanel({side,team,score,bonus,dim}:{side:'home'|'away';team:Side;score:number;bonus:boolean;dim:boolean}){
 return <section className={styles.team} data-side={side} data-dim={dim||undefined} aria-label={`${side==='home'?'Home':'Away'}: ${team.name}`}>
  <div className={styles.head}>
    <span className={styles.side}>{side==='home'?'Home':'Away'}</span>
    <h2 className={styles.name}>{team.name}</h2>
  </div>
  <strong className={styles.score} data-wide={score>=100||undefined}>{score}</strong>
  <dl className={styles.stats}>
    <div><dt>Fouls</dt><dd>{team.teamFouls}{bonus&&<span className={styles.bonus}>Bonus</span>}</dd></div>
    <div><dt>Timeouts used</dt><dd>{team.timeouts}</dd></div>
  </dl>
 </section>
}

function ClockFace({timing,offset}:{timing:VenueTime;offset:number}){
 const [tick,setTick]=useState(()=>performance.now())
 const value=boardReading(timing,Math.max(timing.serverNow,tick+offset))
 const status=boardStatus(timing,value)
 const ticking=(value.game>0&&timing.game.since!==null)||(!!value.timeout&&timing.timeout?.since!=null)
 useEffect(()=>{
   if(!ticking)return
   const timer=setInterval(()=>setTick(performance.now()),80)
   return()=>clearInterval(timer)
 },[ticking])
 return <div className={styles.clocks}>
  <div className={styles.display}>
   <div role="timer" aria-label="Game clock" className={styles.clock} data-expired={!value.game||undefined}>{digits(value.game)}</div>
   <div className={styles.state} data-state={status} role="status"><i aria-hidden="true"/>{status}</div>
  </div>
  {!!value.timeout
    ? <div role="timer" aria-label="Timeout" className={styles.timeout}><span>Timeout</span><b>{digits(value.timeout)}</b></div>
    : value.shot!==null&&<div role="timer" aria-label="Shot clock" className={styles.shot} data-expired={value.shot===0||undefined} data-urgent={(status==='Running'&&value.shot<=5000)||undefined}><span>Shot clock</span><b>{digits(value.shot,true)}</b></div>}
 </div>
}
