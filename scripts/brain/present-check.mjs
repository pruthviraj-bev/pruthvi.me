import {chromium} from 'playwright';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const url=process.env.STORY_URL||'http://127.0.0.1:8765/prototype/brain-story/';const errors=[],metrics=[];
const ctx=await b.newContext({viewport:{width:1440,height:900},recordVideo:{dir:'screenshots/brain-present/video',size:{width:1440,height:900}}});
const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.stack));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
await page.addInitScript(()=>{window.draws=0;const f=WebGL2RenderingContext.prototype.drawElements;WebGL2RenderingContext.prototype.drawElements=function(...a){window.draws++;return f.apply(this,a)}});
await page.goto(url);await page.waitForSelector('.graphics-ready');await page.evaluate(()=>document.fonts.ready);
const seek=async(v,p=page)=>{await p.evaluate(t=>{const f=document.querySelector('.film');scrollTo(0,(f.offsetHeight-innerHeight)*t)},v);await p.waitForTimeout(90)};
const hash=async()=>createHash('sha256').update(await page.locator('#story-canvas canvas').screenshot()).digest('hex');
for(const p of [0,.16,.30,.39,.46,.54,.64,.67,.76,.86,.98]){await seek(p);await page.screenshot({path:'screenshots/brain-present/desktop-'+p+'.png'});metrics.push([p,await page.locator('#story-canvas').evaluate(n=>{n.dispatchEvent(new Event('metricsrequest'));return JSON.parse(n.dataset.metrics)})])}
for(const p of [.16,.46,.64,.96]){await seek(p);const before=await hash();await seek(.99);await seek(.36);await seek(p);assert.equal(before,await hash(),'Reversal at '+p)}
await seek(.86);const beforeResize=await hash();await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);await page.setViewportSize({width:1440,height:900});await seek(.86);assert.equal(beforeResize,await hash(),'Resize at software layers');
await page.reload();await page.waitForSelector('.graphics-ready');await page.waitForTimeout(100);assert.ok(Math.abs(+(await page.locator('.film').getAttribute('data-progress'))-.86)<.01);
for(let i=0;i<=60;i++)await seek(i/60);for(let i=60;i>=0;i--)await seek(i/60);
await seek(.64);const idle=await page.evaluate(()=>window.draws);await page.waitForTimeout(300);assert.equal(idle,await page.evaluate(()=>window.draws));
await page.locator('.skip-story').focus();await page.keyboard.press('Enter');await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>document.activeElement.id),'story-text');const off=await page.evaluate(()=>window.draws);await page.waitForTimeout(300);assert.equal(off,await page.evaluate(()=>window.draws));
await page.locator('.lite-toggle').click();await page.reload();await page.waitForTimeout(150);assert.equal(await page.locator('body').evaluate(n=>n.classList.contains('graphics-ready')),false);console.log('reverse, resize, refresh, idle, skip, lite passed');
for(const [name,w,h,reduced,fail]of [['mobile',390,844,false,false],['small',360,800,false,false],['tablet',768,1024,false,false],['reduced',1440,900,true,false],['no-gl',1440,900,false,true]]){
 const p=await b.newPage({viewport:{width:w,height:h},reducedMotion:reduced?'reduce':'no-preference'});p.on('pageerror',e=>errors.push(name+' '+e.message));p.on('response',r=>{if(r.status()>=400)errors.push(name+' '+r.status()+' '+r.url())});
 if(fail)await p.addInitScript(()=>{const f=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(n,...a){return n==='webgl2'?null:f.call(this,n,...a)}});
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);
 if(!reduced)for(const v of [.16,.39,.46,.54,.64,.67,.76,.86,.98]){await seek(v,p);if(name==='mobile')await p.screenshot({path:'screenshots/brain-present/mobile-'+v+'.png'})}
 const m=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,heavy:performance.getEntriesByType('resource').filter(r=>/BrainScene|react-three-fiber|client\./.test(r.name)).length,encoded:performance.getEntriesByType('resource').reduce((n,r)=>n+r.encodedBodySize,0)}));assert.equal(m.overflow,0);assert.equal(m.heavy,0);console.log(name,m);await p.close();
}
const plain=await b.newPage({javaScriptEnabled:false});await plain.goto(url);assert.match(await plain.locator('.readable-story').innerText(),/motor driver|separate driver/);assert.match(await plain.locator('.readable-story').innerText(),/updates state/);await plain.close();
assert.deepEqual(errors,[]);console.log('metrics',JSON.stringify(metrics));const video=page.video();await ctx.close();await video.saveAs('screenshots/brain-present/full-forward-reverse.webm');
for(const [name,start,end]of [['childhood-to-present',.34,.70],['hardware-and-software',.58,1]]){
 const c=await b.newContext({viewport:{width:1440,height:900},recordVideo:{dir:'screenshots/brain-present/video',size:{width:1440,height:900}}});const p=await c.newPage();await p.goto(url);await p.waitForSelector('.graphics-ready');for(let i=0;i<=45;i++)await seek(start+(end-start)*i/45,p);await p.waitForTimeout(200);const v=p.video();await c.close();await v.saveAs('screenshots/brain-present/'+name+'.webm');
}
await b.close();
