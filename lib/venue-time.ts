type Timer={ms:number;since:number|null}
export type VenueTime={serverNow:number;game:Timer;shot:(Timer & {visible:boolean})|null;timeout:Timer|null;possession:'home'|'away'|null;operatorOffline?:boolean}
function remaining(t:Timer,at:number){
 return t.since===null?t.ms:Math.max(0,t.ms-Math.max(0,at-t.since))
}
export function boardReading(t:VenueTime,at:number){
 const end=t.game.since===null?at:Math.min(at,t.game.since+t.game.ms)
 return {game:remaining(t.game,at),shot:t.shot?.visible?remaining(t.shot,end):null,timeout:t.timeout?remaining(t.timeout,at):null}
}
export function boardStatus(t:VenueTime,value:ReturnType<typeof boardReading>){
 if(value.timeout)return t.timeout?.since===null?'Timeout paused':'Timeout'
 if(!value.game)return 'Period over'
 if(value.shot===0)return 'Shot expired'
 if(t.game.since===null)return 'Paused'
 if(value.shot!==null&&t.shot?.since===null)return 'Shot held'
 return 'Running'
}
export function digits(ms:number,short=false){
 const sec=Math.ceil(ms/1000)
 if(ms<(short?5000:60000))return (Math.ceil(ms/100)/10).toFixed(1)
 if(short)return String(sec)
 return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
}
