import test from 'node:test'
import assert from 'node:assert/strict'
import {boardReading,digits} from '../lib/venue-time.ts'
const game={game:{ms:60000,since:1000},shot:{ms:24000,since:1000,visible:true},timeout:null,possession:null,serverNow:1000}
test('a late render catches up without extending a period or hiding an expired shot',()=>{
  assert.deepEqual(boardReading(game,26000),{game:35000,shot:0,timeout:null})
  assert.equal(boardReading({...game,game:{ms:1000,since:1000}},50000).shot,23000)
  assert.equal(boardReading({...game,shot:{...game.shot,visible:false}},2000).shot,null)
  assert.equal(digits(1),'0.1')
  assert.equal(digits(0,true),'0.0')
  assert.equal(digits(600000),'10:00')
})
