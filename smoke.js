// Run against a server started locally with npm start.
import WebSocket from 'ws'
import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
const origin='http://127.0.0.1:3000'
for(let i=0;i<30;i++){
  try {if((await fetch(origin)).ok) break} catch {}
  await delay(100)
}
function client(){
  const ws=new WebSocket('ws://127.0.0.1:3000/play',{origin})
  ws.on('message',raw=>{
    const data=JSON.parse(raw)
    if('id' in data) ws.id=data.id
    else ws.world=data
  })
  return ws
}
async function wait(check){
  for(let i=0;i<150;i++){
    if(check()) return
    await delay(15)
  }
  assert.fail('Timed out waiting for shared game state')
}
const a=client(),b=client()
try{
  await wait(()=>[a,b].every(s=>s.world?.players.length===2))
  assert.notEqual(a.id,b.id)
  a.send(JSON.stringify({axis:0,action:'jump'}))
  await wait(()=>b.world.players.some(p=>p.id===a.id && p.y<480))
  console.log('Two clients connected and shared a jump')
}finally{a.close();b.close()}
