import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {WebSocketServer} from 'ws'
import {Arena} from './arena.js'

const arena=new Arena()
const files=new Map(['index.html','arena.js','game.js'].map(name=>
  ['/'+name,readFileSync(new URL(name,import.meta.url))]))
const server=createServer((req,res)=>{
  const path=req.url.split('?')[0]
  const data=files.get(path==='/'?'/index.html':path)
  if(!data){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
  res.end(data)
})
const sockets=new WebSocketServer({server,path:'/play',maxPayload:256,
  verifyClient:({origin,req})=>['http://','https://'].some(s=>origin===s+req.headers.host)})
sockets.on('connection',ws=>{
  const player=arena.join()
  if(!player) return ws.close(4000,'Arena full')
  ws.send(JSON.stringify({id:player.id}))
  ws.live=true
  ws.on('pong',()=>ws.live=true)
  ws.on('error',()=>ws.terminate())
  ws.on('close',()=>arena.leave(player))
  ws.on('message',raw=>{
    try {
      const data=JSON.parse(raw)
      if(data && typeof data.action==='string') arena.input(player,data)
    } catch {}
  })
})
setInterval(()=>{
  for(const ws of sockets.clients){
    if(!ws.live) ws.terminate()
    else {ws.live=false;ws.ping()}
  }
},10000)
let frame=0
setInterval(()=>{
  arena.tick()
  if(++frame%2 || !sockets.clients.size) return
  const data=JSON.stringify(arena)
  for(const ws of sockets.clients) if(ws.readyState===1 && ws.bufferedAmount<32768) ws.send(data)
},1000/60)
const port=Number(process.env.PORT||3000)
server.listen(port,'0.0.0.0',()=>{
  console.log('Play http://localhost:'+port)
  for(const n of Object.values(networkInterfaces()).flat())
    if(n.family==='IPv4'&&!n.internal) console.log('LAN http://'+n.address+':'+port)
})
