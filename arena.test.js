import test from 'node:test'
import assert from 'node:assert/strict'
import {Arena} from './arena.js'
function run(a,n){while(n--) a.tick()}
test('jump reaches a platform and cannot repeat in air',()=>{
  const a=new Arena(),p=a.join()
  a.input(p,{action:'jump'})
  run(a,10)
  const v=p.v
  a.input(p,{action:'jump'})
  assert.equal(p.v,v)
  run(a,40)
  assert.equal(p.y,365)
})
test('two fighters, one hit per swing, knockback and recovery',()=>{
  const a=new Arena(),p=a.join(),q=a.join()
  q.x=p.x+60
  a.input(p,{action:'strike'})
  run(a,3)
  assert.equal(q.hp,100)
  run(a,14)
  assert.equal(q.hp,75)
  assert.ok(q.x>p.x+60)
  a.input(p,{action:'strike'})
  assert.equal(p.move,null)
})
test('fall awards one point and restarts',()=>{
  const a=new Arena(),p=a.join(),q=a.join()
  a.input(q,{axis:1})
  run(a,190)
  assert.equal(p.wins,1)
  assert.equal(a.round,2)
  assert.equal(q.hp,100)
})
test('capacity and vacated seats',()=>{
  const a=new Arena(),p=a.join()
  a.join();a.join();a.join()
  assert.equal(a.join(),undefined)
  a.leave(p)
  assert.equal(a.join().id,p.id)
})
