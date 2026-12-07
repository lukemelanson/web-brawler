// Positions use canvas pixels. Durations use 60 Hz simulation ticks.
export const ledges = [[115,1085,500],[175,415,365],[785,1025,365],[490,710,245]]
export const moves = {
  strike: {duration:15, cooldown:28, active:[4,10], reach:111, damage:25, push:14}
}
export class Arena {
  players = []
  round = 1
  pause = 0
  winner = ''
  join() {
    const id = [0,1,2,3].find(i=>!this.players.some(p=>p.id===i))
    if(id===undefined) return
    const p = {id,wins:0}
    this.players.push(p)
    this.spawn(p)
    if(this.players.length===2 && !this.pause) this.players.forEach(q=>this.spawn(q))
    return p
  }
  spawn(p) {
    Object.assign(p,{x:[360,840,220,980][p.id],y:500,v:0,k:0,dir:p.id%2?-1:1,
      hp:100,ground:true,axis:0,age:0,move:null,cool:0,flash:0})
  }
  leave(p) {
    this.players=this.players.filter(q=>q!==p)
    if(this.players.length<2){
      this.pause=0
      this.players.forEach(q=>this.spawn(q))
    }
  }
  input(p,{axis,action}) {
    if([-1,0,1].includes(axis)) p.axis=axis
    if(!p.hp || this.pause) return
    if(action==='jump' && p.ground) {p.v=-16;p.ground=false}
    if(Object.hasOwn(moves,action) && !p.cool && !p.move){
      p.move=action
      p.age=0
      p.cool=moves[action].cooldown
      p.hits=new Set()
    }
  }
  tick(){
    if(this.pause){
      if(!--this.pause){this.round++;this.players.forEach(p=>this.spawn(p))}
      return
    }
    const alive=this.players.filter(p=>p.hp)
    for(const p of alive){
      if(p.cool) p.cool--
      if(p.flash) p.flash--
      if(p.axis && !p.move) p.dir=p.axis
      p.x+=p.axis*5.6+p.k
      p.k*=.91
      const old=p.y
      p.y+=p.v+=.68
      p.ground=false
      for(const [l,r,y] of ledges){
        if(p.x>=l && p.x<=r && old<=y && p.y>=y){
          p.y=y;p.v=0;p.ground=true
        }
      }
      if(p.y>650) p.hp=0
    }
    for(const p of alive){
      if(!p.move) continue
      const m=moves[p.move]
      if(++p.age>=m.duration){p.move=null;continue}
      if(p.age<m.active[0] || p.age>m.active[1]) continue
      for(const q of alive){
        const dx=(q.x-p.x)*p.dir
        if(q===p || p.hits.has(q.id) || dx< -8 || dx>m.reach || Math.abs(q.y-p.y)>60) continue
        p.hits.add(q.id)
        q.hp=Math.max(0,q.hp-m.damage)
        q.flash=8;q.k=m.push*p.dir;q.v=-5
      }
    }
    const left=this.players.filter(p=>p.hp)
    if(this.players.length===1 && !left.length) this.spawn(this.players[0])
    if(this.players.length>=2 && left.length<=1){
      this.pause=120
      this.winner=left.length?'P'+(left[0].id+1)+' WINS':'DRAW'
      if(left.length) left[0].wins++
    }
  }
}
