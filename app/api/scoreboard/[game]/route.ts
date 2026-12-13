import { NextResponse, type NextRequest } from 'next/server'

type Context = {params:Promise<{game:string}>}
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
const noStore={'Cache-Control':'private, no-store, no-transform'}
function failure(status=404){return NextResponse.json({error:'Display unavailable'},{status,headers:noStore})}
const base=()=>process.env.SHOTCLOCK_API_URL?.replace(/\/$/,'')
function upstreamHeaders(){
  const h=new Headers()
  if(process.env.PUBLIC_SITE_KEY) h.set('x-shotclock-site-key',process.env.PUBLIC_SITE_KEY)
  return h
}

export async function POST(request:NextRequest,{params}:Context){
 const {game}=await params
 if(!uuid.test(game)||!base())return failure()
 if(request.headers.get('sec-fetch-site')!=='same-origin'||request.headers.get('x-requested-with')!=='Shotclock'||Number(request.headers.get('content-length')??Infinity)>256)return failure(403)
 try{
   const {code}=await request.json()
   if(typeof code!=='string'||!/^[\w-]{43}$/.test(code))return failure(400)
   const headers=upstreamHeaders()
   headers.set('Content-Type','application/json')
   const paired=await fetch(base()+'/public/games/'+game+'/pair',{method:'POST',headers,body:JSON.stringify({code}),cache:'no-store',signal:AbortSignal.timeout(8000)})
   if(!paired.ok)return failure(paired.status)
   const {token}=await paired.json()
   if(!/^[\w-]{43}$/.test(token))return failure(502)
   const result=NextResponse.json({paired:true},{headers:noStore})
   result.cookies.set('venue-session',token,{path:'/api/scoreboard/'+game,secure:process.env.NODE_ENV==='production',httpOnly:true,sameSite:'strict',maxAge:43200})
   return result
 }catch{return failure(503)}
}

export async function GET(request:NextRequest,{params}:Context){
 const {game}=await params
 if(!uuid.test(game)||!base())return failure()
 const stream=request.nextUrl.searchParams.has('stream')
 const session=request.cookies.get('venue-session')?.value
 const headers=upstreamHeaders()
 if(session && !request.nextUrl.searchParams.has('public')) headers.set('Authorization','Bearer '+session)
 if(stream)headers.set('Accept','text/event-stream')
 try{
   const upstream=await fetch(base()+'/public/games/'+game+'/scoreboard'+(stream?'/stream':''),{headers,cache:'no-store',signal:stream?request.signal:AbortSignal.timeout(7000)})
   if(!upstream.ok)return failure(upstream.status)
   return new Response(upstream.body,{headers:{...noStore,'Content-Type':stream?'text/event-stream':'application/json','X-Accel-Buffering':'no'}})
 }catch{return failure(503)}
}
