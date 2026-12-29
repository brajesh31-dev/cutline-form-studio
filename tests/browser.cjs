const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const zlib=require('node:zlib');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/cutline-form-studio/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(x=>fs.statSync(path.join(root,x)).isFile()));
const types={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  let name=url.pathname.startsWith(prefix)?url.pathname.slice(prefix.length):'';
  if(url.pathname===prefix)name='index.html';
  const ok=files.has(name);
  if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':types[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});

// Independent decode of actual Chrome screenshot pixels, PNG 8-bit RGB/RGBA.
function pixels(png) {
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  let width,height,bpp;
  const chunks=[];
  for(let pos=8;pos<png.length;) {
    const length=png.readUInt32BE(pos),kind=png.toString('ascii',pos+4,pos+8);
    const chunk=png.subarray(pos+8,pos+8+length);
    if(kind==='IHDR') {
      width=chunk.readUInt32BE(0);height=chunk.readUInt32BE(4);
      assert.equal(chunk[8],8);
      assert.ok(chunk[9]===2||chunk[9]===6);
      bpp=chunk[9]===2?3:4;
      assert.equal(chunk[12],0);
    }
    if(kind==='IDAT')chunks.push(chunk);
    pos+=length+12;
  }
  const raw=zlib.inflateSync(Buffer.concat(chunks)),stride=width*bpp;
  const out=Buffer.alloc(width*height*bpp);
  for(let row=0;row<height;row++) {
    const mode=raw[row*(stride+1)];
    assert.ok(mode<=4);
    for(let i=0;i<stride;i++) {
      const index=row*stride+i;
      const left=i>=bpp?out[index-bpp]:0;
      const up=row?out[index-stride]:0;
      const corner=row&&i>=bpp?out[index-stride-bpp]:0;
      let delta=0;
      if(mode===1)delta=left;
      if(mode===2)delta=up;
      if(mode===3)delta=Math.floor((left+up)/2);
      if(mode===4) {
        const p=left+up-corner;
        const distance=[Math.abs(p-left),Math.abs(p-up),Math.abs(p-corner)];
        delta=distance[0]<=distance[1]&&distance[0]<=distance[2]?left:distance[1]<=distance[2]?up:corner;
      }
      out[index]=(raw[row*(stride+1)+1+i]+delta)&255;
    }
  }
  return {sample(x,y){
    const ix=Math.round(1+(width-2)*x/480),iy=Math.round(1+(height-2)*y/320);
    const at=(iy*width+ix)*bpp;
    return Array.from(out.subarray(at,at+3));
  }};
}

async function pixelProof(page,cx,cy,outsideX=25,outsideY=25) {
  const buffer=await page.locator('#canvas').screenshot();
  const p=pixels(buffer),inside=p.sample(cx,cy),outside=p.sample(outsideX,outsideY);
  assert.ok(inside[0]>160&&inside[1]>120&&inside[2]<175,JSON.stringify(inside));
  assert.ok(outside[0]<90&&outside[1]<110&&outside[2]<130,JSON.stringify(outside));
  return buffer;
}

async function text(page,id,expected) {
  assert.equal(await page.locator('#'+id).textContent(),expected,id);
}

async function maskShape(page,tag,attrs,transform) {
  const el=page.locator('#cut-group > '+tag);
  assert.equal(await el.count(),1);
  assert.equal(await el.getAttribute('fill'),'black');
  assert.equal(await page.locator('#masked-field').getAttribute('mask'),'url(#cut-mask)');
  assert.equal(await page.locator('#cut-mask > rect').getAttribute('fill'),'white');
  assert.equal(await page.locator('#cut-group').getAttribute('transform'),transform);
  for(const [k,v] of Object.entries(attrs))assert.equal(await el.getAttribute(k),String(v),k);
}

async function overflow(page) {
  const d=await page.evaluate(()=>({
    viewport:innerWidth,width:document.documentElement.scrollWidth,
    offenders:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName).slice(0,8)
  }));
  assert.ok(d.width<=d.viewport,JSON.stringify(d));
}

async function journey(browser,url,width,motion) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:motion,hasTouch:width<=390});
  const page=await context.newPage(),errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url())});
  for(const name of ['', 'work.html','offset.html','arc.html','fold.html','counter.html','studio.html','privacy.html']) {
    const response=await page.goto(url+name);
    assert.equal(response.status(),200);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),true);
    await overflow(page);
  }
  await page.goto(url);
  await page.locator('nav a[href="./lab.html"]').click();
  await page.locator('#cut-group rect').waitFor({state:'attached'});
  await text(page,'area','16000');
  await text(page,'share','≈ 10.42%');
  await text(page,'center','280, 140');
  await text(page,'bounds','200.00 / 90.00 / 360.00 / 190.00');
  await maskShape(page,'rect',{width:160,height:100,x:-80,y:-50},'translate(280 140) rotate(0)');
  const initial=await pixelProof(page,280,140);
  await page.locator('#width').focus();
  await page.keyboard.press('ArrowDown');
  await text(page,'status','Draft changed. Apply to update the mask and receipt.');
  await text(page,'area','16000');
  await page.locator('#width').selectOption('200');
  if(width<=390)await page.locator('#apply').tap();
  else await page.locator('#apply').click();
  await text(page,'area','20000');
  await text(page,'share','≈ 13.02%');
  await maskShape(page,'rect',{width:200,height:100,x:-100,y:-50},'translate(280 140) rotate(0)');
  const changed=await pixelProof(page,280,140);
  assert.notDeepEqual(initial,changed);
  await page.locator('#rotation').selectOption('90');
  await page.locator('#apply').click();
  await text(page,'area','20000');
  await text(page,'bounds','230.00 / 40.00 / 330.00 / 240.00');
  await maskShape(page,'rect',{width:200,height:100},'translate(280 140) rotate(90)');
  await pixelProof(page,280,140);
  await page.locator('#shape').selectOption('diamond');
  await page.locator('#apply').click();
  await text(page,'area','10000');
  await maskShape(page,'polygon',{points:'0,-50 100,0 0,50 -100,0'},'translate(280 140) rotate(90)');
  await pixelProof(page,280,140);
  await page.locator('#preset').selectOption('arc');
  await text(page,'area','6000π');
  await text(page,'approx','≈ 18849.56 square graphic units');
  await text(page,'share','≈ 12.27%');
  await maskShape(page,'ellipse',{rx:100,ry:60},'translate(220 160) rotate(30)');
  const arc=await pixelProof(page,220,160);
  await page.locator('#shape').selectOption('rectangle');
  await page.locator('#width').selectOption('320');
  await page.locator('#height').selectOption('240');
  await page.locator('#rotation').selectOption('45');
  await page.locator('#x').selectOption('140');
  await page.locator('#y').selectOption('100');
  await page.locator('#apply').click();
  assert.equal(await page.locator('#error').isVisible(),true);
  await text(page,'area','6000π');
  await maskShape(page,'ellipse',{rx:100,ry:60},'translate(220 160) rotate(30)');
  assert.deepEqual(await pixelProof(page,220,160),arc);
  await page.locator('#undo').click();
  await text(page,'area','10000');
  await maskShape(page,'polygon',{points:'0,-50 100,0 0,50 -100,0'},'translate(280 140) rotate(90)');
  assert.equal(await page.locator('#error').isVisible(),false);
  await page.locator('#reset').click();
  await text(page,'area','16000');
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await pixelProof(page,280,140);
  await page.locator('#preset').selectOption('counter');
  await text(page,'area','26400');
  await maskShape(page,'rect',{width:120,height:220},'translate(200 160) rotate(90)');
  await pixelProof(page,200,160);
  await overflow(page);
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),motion==='reduce');
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.equal(await page.locator('h1').textContent(),'Outside the field.');
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await context.close();
  console.log('Passed',width,motion);
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  let browser;
  try {
    assert.ok(process.env.CHROMIUM_PATH,'Existing Chrome required');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
    for(const width of [1280,768,390,320]) {
      for(const motion of ['no-preference','reduce'])await journey(browser,url,width,motion);
    }
  }finally{
    if(browser)await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
