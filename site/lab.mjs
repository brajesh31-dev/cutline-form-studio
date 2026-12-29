import {PRESETS,SHAPES,FIELD,geometry,newHistory,apply,undo,selectPreset} from './model.mjs?v=49ef9a5e4f67';
const $=id=>document.getElementById(id);
const ns='http://www.w3.org/2000/svg';
let history=newHistory();
const keys=['shape','width','height','rotation','x','y'];
const names={offset:'Offset Void',arc:'Arc Register',fold:'Folded Interval',counter:'Silent Counter'};

function item(menu,value,label=value) {
  const o=document.createElement('option');
  o.value=String(value);
  o.textContent=String(label);
  menu.append(o);
}

function menu(id,min,max,step) {
  for(let n=min;n<=max;n+=step)item($(id),n);
}

function svg(tag,attrs,parent) {
  const el=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
  parent.append(el);
  return el;
}

function draft() {
  return Object.fromEntries(keys.map(k=>[k,k==='shape'?$(k).value:Number($(k).value)]));
}

function render() {
  const s=history.present,g=geometry(s);
  for(const k of keys)$(k).value=String(s[k]);
  $('preset').value=history.preset;
  $('cut-group').replaceChildren();
  $('cut-group').setAttribute('transform',`translate(${g.cx} ${g.cy}) rotate(${s.rotation})`);
  const a=s.width/2,b=s.height/2;
  if(s.shape==='rectangle')svg('rect',{x:-a,y:-b,width:s.width,height:s.height,fill:'black'},$('cut-group'));
  else if(s.shape==='ellipse')svg('ellipse',{cx:0,cy:0,rx:a,ry:b,fill:'black'},$('cut-group'));
  else svg('polygon',{points:`0,${-b} ${a},0 0,${b} ${-a},0`,fill:'black'},$('cut-group'));
  $('outline').setAttribute('x',String(g.bounds.left));
  $('outline').setAttribute('y',String(g.bounds.top));
  $('outline').setAttribute('width',String(g.bounds.right-g.bounds.left));
  $('outline').setAttribute('height',String(g.bounds.bottom-g.bounds.top));
  $('specimen').textContent=names[history.preset];
  $('area').textContent=g.pi?g.coefficient+'π':String(g.coefficient);
  $('approx').textContent=(g.pi?'≈ ':'')+g.area.toFixed(2)+' square graphic units';
  $('share').textContent='≈ '+g.share.toFixed(2)+'%';
  $('center').textContent=g.cx+', '+g.cy;
  $('bounds').textContent=[g.bounds.left,g.bounds.top,g.bounds.right,g.bounds.bottom].map(v=>v.toFixed(2)).join(' / ');
  $('size').textContent=s.width+' × '+s.height;
  $('angle').textContent=s.rotation+'°';
  $('offset').textContent=s.x+', '+s.y;
  $('undo').disabled=history.past.length===0;
  $('error').hidden=true;
  $('status').textContent='Applied specimen shown. '+history.past.length+' undo steps.';
}

for(const key of Object.keys(PRESETS))item($('preset'),key,names[key]);
for(const shape of SHAPES)item($('shape'),shape);
menu('width',40,320,20);menu('height',40,240,20);
menu('rotation',-90,90,15);menu('x',-140,140,20);menu('y',-100,100,20);
for(const key of keys)$(key).addEventListener('change',()=>{
  $('status').textContent='Draft changed. Apply to update the mask and receipt.';
  $('error').hidden=true;
});
$('preset').addEventListener('change',()=>{history=selectPreset(history,$('preset').value);render()});
$('apply').addEventListener('click',()=>{
  try{history=apply(history,draft());render()}
  catch {
    $('error').textContent='Aperture outside field. Reduce its size or offset; previous applied mask and receipt remain shown.';
    $('error').hidden=false;
    $('status').textContent='Draft rejected. Previous applied specimen retained.';
  }
});
$('undo').addEventListener('click',()=>{history=undo(history);render()});
$('reset').addEventListener('click',()=>{history=newHistory(history.preset);render()});
$('field-size').textContent=FIELD.width+' × '+FIELD.height;
render();
