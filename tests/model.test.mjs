import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {FIELD,SHAPES,PRESETS,geometry,newHistory,apply,undo,selectPreset,HISTORY_LIMIT} from '../site/model.mjs';
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' != '+expected);

function oracle(s) {
  const a=s.width/2,b=s.height/2;
  const angle=s.rotation/180*Math.PI;
  const c=Math.cos(angle),t=Math.sin(angle);
  const center=[240+s.x,160+s.y];
  const transform=([x,y])=>[center[0]+x*c-y*t,center[1]+x*t+y*c];
  let vertices,area;
  if(s.shape==='ellipse') {
    // Differentiate parametric x(t), y(t) and evaluate each tangent extremum.
    const tx=Math.atan2(-b*t,a*c),ty=Math.atan2(b*c,a*t);
    vertices=[tx,tx+Math.PI,ty,ty+Math.PI].map(q=>[a*Math.cos(q),b*Math.sin(q)]);
    area={coefficient:a*b,pi:true};
  } else {
    vertices=s.shape==='rectangle'?[[-a,-b],[a,-b],[a,b],[-a,b]]:[[0,-b],[a,0],[0,b],[-a,0]];
    const sum=vertices.reduce((n,[x,y],i)=>{
      const [xx,yy]=vertices[(i+1)%vertices.length];
      return n+x*yy-y*xx;
    },0);
    area={coefficient:Math.abs(sum)/2,pi:false};
  }
  const points=vertices.map(transform);
  const bounds={left:Math.min(...points.map(p=>p[0])),right:Math.max(...points.map(p=>p[0])),
    top:Math.min(...points.map(p=>p[1])),bottom:Math.max(...points.map(p=>p[1]))};
  const contained=points.every(([x,y])=>x>=-1e-9&&x<=480+1e-9&&y>=-1e-9&&y<=320+1e-9);
  return {bounds,contained,...area};
}

test('four original presets and exact area receipts',()=>{
  assert.deepEqual(FIELD,{width:480,height:320});
  assert.equal(Object.keys(PRESETS).length,4);
  assert.deepEqual(Object.values(PRESETS).map(s=>geometry(s).contained),[true,true,true,true]);
  assert.deepEqual(Object.values(PRESETS).map(s=>[geometry(s).coefficient,geometry(s).pi]),[
    [16000,false],[6000,true],[16000,false],[26400,false]
  ]);
});

test('57,915 shape/dimension/angle/offset cases, independent polygon and ellipse tangent extrema',()=>{
  let cases=0;
  for(const shape of SHAPES) {
    for(let width=40;width<=320;width+=20) {
      for(let height=40;height<=240;height+=20) {
        for(let rotation=-90;rotation<=90;rotation+=15) {
          for(const x of [-140,0,140]) {
            for(const y of [-100,0,100]) {
              const state={shape,width,height,rotation,x,y};
              const result=geometry(state),expected=oracle(state);
              for(const k of ['left','right','top','bottom'])near(result.bounds[k],expected.bounds[k]);
              assert.equal(result.coefficient,expected.coefficient);
              assert.equal(result.pi,expected.pi);
              assert.equal(result.contained,expected.contained);
              near(result.area,expected.coefficient*(expected.pi?Math.PI:1));
              cases++;
            }
          }
        }
      }
    }
  }
  assert.equal(cases,57915);
});

test('true contact and outside-field behavior differ by shape',()=>{
  const rect={shape:'rectangle',width:200,height:120,rotation:0,x:140,y:100};
  const g=geometry(rect);
  assert.equal(g.contained,true);
  near(g.bounds.right,480);
  near(g.bounds.bottom,320);
  assert.equal(geometry({...rect,width:220}).contained,false);
  const long={shape:'rectangle',width:320,height:240,rotation:45,x:0,y:0};
  assert.equal(geometry(long).contained,false);
  assert.equal(geometry({...long,shape:'ellipse'}).contained,true);
  assert.equal(geometry({...long,shape:'diamond'}).contained,true);
});

test('rotation and translation preserve ideal area; 90° exchanges bounding spans',()=>{
  for(const shape of SHAPES) {
    const s={shape,width:200,height:120,rotation:0,x:0,y:0};
    const g=geometry(s);
    const h=geometry({...s,rotation:90,x:20,y:-20});
    assert.equal(g.coefficient,h.coefficient);
    assert.equal(g.area,h.area);
    near(h.bounds.right-h.bounds.left,g.bounds.bottom-g.bounds.top);
    near(h.bounds.bottom-h.bounds.top,g.bounds.right-g.bounds.left);
    assert.equal(h.cx,260);
    assert.equal(h.cy,140);
  }
});

test('draft rejection retains prior applied geometry and history',()=>{
  const history=newHistory();
  const initial=structuredClone(history);
  assert.throws(()=>apply(history,{...history.present,width:320,height:240,rotation:45,x:140}),RangeError);
  assert.deepEqual(history,initial);
  const next=apply(history,{...history.present,width:200});
  assert.equal(geometry(next.present).coefficient,20000);
  assert.deepEqual(undo(next),initial);
});

test('preset selection, no-op, reset and bounded undo',()=>{
  let history=newHistory();
  assert.equal(apply(history,{...history.present}),history);
  const initial=structuredClone(history);
  const next=selectPreset(history,'arc');
  assert.equal(next.preset,'arc');
  assert.deepEqual(undo(next),initial);
  for(let i=0;i<55;i++)history=apply(history,{...history.present,x:i%2?0:20});
  assert.equal(history.past.length,HISTORY_LIMIT);
  for(let i=0;i<HISTORY_LIMIT;i++)history=undo(history);
  assert.equal(history.past.length,0);
  assert.equal(undo(history),history);
  assert.deepEqual(newHistory('fold').present,PRESETS.fold);
});

test('invalid shape, step, number and preset rejected',()=>{
  for(const draft of [{shape:'circle'},{width:41},{height:260},{rotation:7},{x:160},{y:1},{width:NaN}]) {
    assert.throws(()=>geometry({...PRESETS.offset,...draft}),TypeError);
  }
  assert.throws(()=>newHistory('__proto__'),RangeError);
  assert.throws(()=>selectPreset(newHistory(),'not-a-preset'),RangeError);
});

test('ten pages, nine exact canonical URLs, unique art and deterministic assets',()=>{
  const base=new URL('../site/',import.meta.url),read=name=>fs.readFileSync(new URL(name,base));
  const files=fs.readdirSync(base).filter(f=>f.endsWith('.html'));
  assert.equal(files.length,10);
  const canon=[],refs=new Set();
  for(const name of files) {
    const html=read(name).toString(),url='https://brajesh31-dev.github.io/cutline-form-studio/'+(name==='index.html'?'':name);
    const actual=Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)">/g),m=>m[1]);
    assert.deepEqual(actual,name==='404.html'?[]:[url]);canon.push(...actual);
    assert.ok(html.includes("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'"));
    for(const m of html.matchAll(/(?:href|src)="\.\/([^"#?]*)(?:\?v=([0-9a-f]{12}))?"/g)) {
      const f=m[1]||'index.html';
      assert.ok(read(f).length>0);
      if(m[2]) {
        assert.equal(crypto.createHash('sha256').update(read(f)).digest('hex').slice(0,12),m[2]);
        refs.add(f);
      }
    }
  }
  assert.equal(new Set(canon).size,9);
  const art=fs.readdirSync(new URL('art/',base));
  assert.equal(art.length,11);
  assert.equal(new Set(art.map(x=>crypto.createHash('sha256').update(read('art/'+x)).digest('hex'))).size,11);
  assert.equal(refs.size,13);
  assert.ok(read('lab.mjs').toString().includes('model.mjs?v='+crypto.createHash('sha256').update(read('model.mjs')).digest('hex').slice(0,12)));
});
