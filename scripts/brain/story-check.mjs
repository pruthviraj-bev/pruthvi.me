import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const url=process.env.STORY_URL||'http://127.0.0.1:8765/prototype/brain-story/';
const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:'screenshots/brain-story/video',size:{width:1440,height:900}}});
const page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
await page.addInitScript(()=>{window.drawCount=0;const original=WebGL2RenderingContext.prototype.drawElements;WebGL2RenderingContext.prototype.drawElements=function(...args){window.drawCount++;return original.apply(this,args)}});
await page.goto(url);await page.waitForSelector('body.graphics-ready');await page.evaluate(()=>document.fonts.ready);
async function seek(p){await page.evaluate(v=>{const f=document.querySelector('.film');scrollTo(0,(f.offsetHeight-innerHeight)*v)},p);await page.waitForTimeout(120)}
for(const p of [0,.32,.47,.73,.84,.97,1]){await seek(p);await page.screenshot({path:'screenshots/brain-story/desktop-'+p+'.png'})}
await seek(.32);const motorFrame=await page.locator('#story-canvas canvas').screenshot();await seek(.40);await seek(.32);assert.deepEqual(await page.locator('#story-canvas canvas').screenshot(),motorFrame,'Motor must become visible again when reversing from the radio');
await seek(.47);const image=async()=>createHash('sha256').update(await page.locator('#story-canvas canvas').screenshot()).digest('hex');const first=await image();
for(let i=0;i<=60;i++){await seek(i/60)}for(let i=60;i>=0;i--){await seek(i/60)}
await seek(.47);assert.equal(first,await image(),'Reverse scroll must restore the canvas exactly');
const draw=await page.evaluate(()=>window.drawCount);await page.waitForTimeout(350);assert.equal(draw,await page.evaluate(()=>window.drawCount),'Idle rendering should stop');
await seek(.73);await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);await page.setViewportSize({width:1440,height:900});await seek(.47);assert.equal(first,await image(),'Resize must not accumulate component transforms');
await page.reload();await page.waitForSelector('body.graphics-ready');await page.waitForTimeout(120);console.log('restored progress',await page.locator('.film').getAttribute('data-progress'));
await page.locator('.skip-story').focus();await page.keyboard.press('Enter');await page.waitForTimeout(150);console.log('skip focus',await page.evaluate(()=>document.activeElement.id));
// The first software frame can finish shader compilation after a large skip.
await page.screenshot();await page.waitForTimeout(300);const off=await page.evaluate(()=>window.drawCount);await page.waitForTimeout(300);assert.equal(off,await page.evaluate(()=>window.drawCount),'Offscreen rendering must settle after the transition');
await page.locator('.lite-toggle').click();await page.reload();await page.waitForTimeout(150);assert.equal(await page.locator('body').evaluate(n=>n.classList.contains('graphics-ready')),false);console.log('lite persistence',true);
for(const [name,w,h,motion,fail] of [['mobile',390,844,false,false],['small',360,800,false,false],['tablet',768,1024,false,false],['reduced',1440,900,true,false],['no-gl',1440,900,false,true]]){
 const p=await browser.newPage({viewport:{width:w,height:h},reducedMotion:motion?'reduce':'no-preference'});p.on('pageerror',e=>errors.push(name+': '+e.message));p.on('response',r=>{if(r.status()>=400)errors.push(name+' '+r.status()+' '+r.url())});
 if(fail)await p.addInitScript(()=>{const fn=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(n,...a){return n==='webgl2'?null:fn.call(this,n,...a)}});
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
 if(!motion)for(const v of [0,.32,.47,.73,.97]){await p.evaluate(t=>{const f=document.querySelector('.film');scrollTo(0,(f.offsetHeight-innerHeight)*t)},v);await p.waitForTimeout(80);if(name==='mobile')await p.screenshot({path:'screenshots/brain-story/mobile-'+v+'.png'})}
 await p.screenshot({path:'screenshots/brain-story/'+name+'.png'});
 const metrics=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,heavy:performance.getEntriesByType('resource').filter(r=>/BrainScene|react-three-fiber|client\./.test(r.name)).length,encodedBytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.encodedBodySize,0)}));
 assert.equal(metrics.overflow,0);assert.equal(metrics.heavy,0);console.log(name,metrics);await p.close();
}
const plain=await browser.newPage({javaScriptEnabled:false});await plain.goto(url);assert.match(await plain.locator('.readable-story').innerText(),/motor/);console.log('no JavaScript readable',true);await plain.close();
assert.deepEqual(errors,[]);console.log('errors',errors);const video=page.video();await context.close();await video.saveAs('screenshots/brain-story/forward-reverse.webm');await browser.close();
