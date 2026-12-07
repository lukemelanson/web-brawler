import {Arena,ledges,moves} from './arena.js'
const c=document.querySelector('canvas').getContext('2d')
const status=document.querySelector('#status'), invite=document.querySelector('#invite')
const colors=['#62efff','#ff587b','#b3ff55','#ffcd55']
let world=new Arena(), me, socket
const keys=new Set()
const axis=()=>Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
function send(action=''){
  if(socket.readyState===1) socket.send(JSON.stringify({axis:axis(),action}))
}
function connect(){
  socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/play')
  socket.onmessage=e=>{
    const data=JSON.parse(e.data)
    if('id' in data){me=data.id;send();return}
    if(world.round!==data.round) send()
    world=data
    status.textContent='P'+(me+1)+' • '+world.players.length+'/4 ONLINE'
    status.style.color=colors[me]
  }
  socket.onclose=e=>{
    status.textContent=e.code===4000?'Arena full • retrying':'Reconnecting…'
    world.players=[]
    setTimeout(connect,2000)
  }
}
connect()
const bindings={Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyJ:'strike',KeyF:'strike'}
onkeydown=e=>{
  if(e.repeat||e.metaKey||e.ctrlKey) return
  if(!bindings[e.code]&&!['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)) return
  e.preventDefault();keys.add(e.code);send(bindings[e.code])
}
onkeyup=e=>{if(keys.delete(e.code)) send()}
onblur=()=>{keys.clear();send()}
invite.onclick=async()=>{
  invite.blur()
  if(['localhost','127.0.0.1'].includes(location.hostname)){
    alert('Open the LAN address printed by npm start, or open your public tunnel URL, then copy the invite from there.')
    return
  }
  try{await navigator.clipboard.writeText(location.origin);invite.textContent='Link copied!'}
  catch{prompt('Share this address',location.origin)}
  setTimeout(()=>invite.textContent='Copy invite link',1800)
}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function line(color,width,...points){
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.stroke()
}
function label(s,x,y,color='#fff',size=16){
  c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(s,x,y)
}
const sky=c.createLinearGradient(0,0,0,600)
;['#100f2b','#473184','#ed7180','#150f30'].forEach((s,i)=>sky.addColorStop(i/3,s))
box(0,0,1200,600,sky)
for(let i=0;i<290;i++)dot(i*397%1200,i*i*17%320,i%3*.55,'#ffffff80')
c.shadowColor='#ff9275';c.shadowBlur=65
dot(600,282,137,'#ffbd8d');c.shadowBlur=0
dot(589,267,133,'#392363')
for(let j=0;j<4;j++){
  c.fillStyle=['#693978','#492963','#291c48','#13132c'][j]
  c.beginPath();c.moveTo(0,600)
  for(let i=0;i<=40;i++){
    const y=320+j*56+Math.sin(i*7+j)*37+Math.cos(i*3+j)*21-Math.abs(i-20)*4
    c.lineTo(i*30,y)
  }
  c.lineTo(1200,600);c.fill()
}
for(const [l,r,y] of ledges){
  box(l+12,y, r-l-24,29,'#0a0b1b')
  box(l,y,r-l,20,'#19172e')
  box(l,y,r-l,4,'#e5dfff')
  box(l,y+4,r-l,3,'#a084fa')
  for(const x of [l+10,r-36])box(x,y+11,26,3,'#b3ff55')
}
const background=c.getImageData(0,0,1200,600)
function fighter(p,t){
  const color=colors[p.id],ink=p.flash?'white':color
  const step=p.ground?(p.axis?Math.sin(t/60)*13:0):10
  c.save();c.translate(p.x,p.y);c.scale(p.dir,1)
  line(ink,8,-17+step,-4,-9,-18,0,-30,15,-20,19-step,-4)
  line(ink,9,0,-30,3,-57)
  line(ink,7,2,-50,-15,-42,-20,-31)
  dot(4,-68,12,ink)
  line('#171327',4,7,-69,14,-69)
  line(ink,7,3,-50,15,-38,29,-45)
  c.translate(29,-45)
  const a=p.move?p.age/moves[p.move].duration:0
  c.rotate(p.move?-1.8+Math.min(1,a*1.6)*2.55:-.98+.05*Math.sin(t/300))
  c.shadowBlur=17;c.shadowColor=color
  line(color,10,7,0,82,0);line('white',4,7,0,82,0)
  c.shadowBlur=0;line('#ddd',6,-9,0,6,0)
  c.restore()
  label(p.id===me?'YOU':'P'+(p.id+1),p.x,p.y-112,color)
}
function draw(t){
  c.putImageData(background,0,0)
  for(let i=0;i<55;i++)dot((i*347+t/35)%1200,600-(i*73+t/26)%355,1.6,'#ffce9eaa')
  label('ROUND '+String(world.round).padStart(2,'0'),600,44,'white',20)
  for(const p of world.players){
    const x=[35,985,260,760][p.id],color=colors[p.id]
    label('P'+(p.id+1)+(p.id===me?' • YOU':'')+'   '+p.wins+' W',x+90,34,color)
    box(x,45,180,9,'#ffffff22');box(x,45,p.hp*1.8,9,color)
    if(p.hp)fighter(p,t)
  }
  if(world.pause) label(world.winner,600,175,'white',48)
  else if(world.players.length===1) label('Practice mode  •  Waiting for a challenger',600,564,'#eeeaff',17)
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
