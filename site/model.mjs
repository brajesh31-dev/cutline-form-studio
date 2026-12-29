export const FIELD={width:480,height:320};
export const SHAPES=['rectangle','ellipse','diamond'];
export const PRESETS={
  offset:{shape:'rectangle',width:160,height:100,rotation:0,x:40,y:-20},
  arc:{shape:'ellipse',width:200,height:120,rotation:30,x:-20,y:0},
  fold:{shape:'diamond',width:200,height:160,rotation:-30,x:20,y:20},
  counter:{shape:'rectangle',width:120,height:220,rotation:90,x:-40,y:0}
};
export const HISTORY_LIMIT=40;
const step=(v,min,max,by)=>Number.isInteger(v)&&v>=min&&v<=max&&(v-min)%by===0;
const EPS=1e-9;

export function validate(s) {
  if(!s||!SHAPES.includes(s.shape)||!step(s.width,40,320,20)||!step(s.height,40,240,20)||
     !step(s.rotation,-90,90,15)||!step(s.x,-140,140,20)||!step(s.y,-100,100,20)) {
    throw new TypeError('Choose values from the bounded graphic menus.');
  }
  return s;
}

export function geometry(s) {
  validate(s);
  const a=s.width/2,b=s.height/2,r=s.rotation*Math.PI/180;
  const c=Math.abs(Math.cos(r)),t=Math.abs(Math.sin(r));
  let hx,hy,coefficient,pi=false;
  if(s.shape==='rectangle') {
    hx=a*c+b*t;
    hy=a*t+b*c;
    coefficient=s.width*s.height;
  } else if(s.shape==='diamond') {
    hx=Math.max(a*c,b*t);
    hy=Math.max(a*t,b*c);
    coefficient=s.width*s.height/2;
  } else {
    hx=Math.hypot(a*c,b*t);
    hy=Math.hypot(a*t,b*c);
    coefficient=s.width*s.height/4;
    pi=true;
  }
  const cx=FIELD.width/2+s.x,cy=FIELD.height/2+s.y;
  const bounds={left:cx-hx,right:cx+hx,top:cy-hy,bottom:cy+hy};
  const contained=bounds.left>=-EPS&&bounds.top>=-EPS&&bounds.right<=FIELD.width+EPS&&bounds.bottom<=FIELD.height+EPS;
  const area=pi?coefficient*Math.PI:coefficient;
  return {cx,cy,bounds,contained,coefficient,pi,area,
    share:area/(FIELD.width*FIELD.height)*100};
}

export function newHistory(preset='offset') {
  if(!Object.hasOwn(PRESETS,preset))throw new RangeError('Unknown specimen.');
  return {preset,present:{...PRESETS[preset]},past:[]};
}

export function apply(history,draft,preset=history.preset) {
  if(!Object.hasOwn(PRESETS,preset))throw new RangeError('Unknown specimen.');
  const g=geometry(draft);
  if(!g.contained)throw new RangeError('The aperture crosses the graphic field. Reduce its size or offset.');
  const next={...draft};
  if(preset===history.preset&&Object.keys(next).every(k=>next[k]===history.present[k]))return history;
  return {preset,present:next,past:[...history.past,{preset:history.preset,present:{...history.present}}].slice(-HISTORY_LIMIT)};
}

export function undo(history) {
  if(!history.past.length)return history;
  const last=history.past.at(-1);
  return {preset:last.preset,present:{...last.present},past:history.past.slice(0,-1)};
}

export function selectPreset(history,key) {
  if(!Object.hasOwn(PRESETS,key))throw new RangeError('Unknown specimen.');
  return apply(history,PRESETS[key],key);
}
