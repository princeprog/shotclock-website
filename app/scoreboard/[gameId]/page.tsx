import { notFound } from 'next/navigation'
import { VenueBoard } from '@/components/venue-board'

export const metadata={title:'Live scoreboard',robots:{index:false,follow:false},referrer:'no-referrer' as const}
export default async function Scoreboard({params}:{params:Promise<{gameId:string}>}) {
 const {gameId}=await params
 if(!/^[0-9a-f-]{36}$/i.test(gameId))notFound()
 return <VenueBoard key={gameId} id={gameId}/>
}
