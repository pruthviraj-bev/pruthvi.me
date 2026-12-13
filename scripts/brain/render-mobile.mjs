// Run against the Astro dev server. Generates original, aligned RGBA renders.
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({reducedMotion:'reduce'});
for(let attempt=0;attempt<20;attempt++){try{await page.goto(process.env.DEV_ORIGIN||'http://127.0.0.1:4321/prototype/brain-story/');break}catch(e){if(attempt===19)throw e;await page.waitForTimeout(250)}}
const result=await page.evaluate(async()=>{
 const T=await import('/node_modules/three/build/three.module.js');
 const {RoomEnvironment}=await import('/node_modules/three/examples/jsm/environments/RoomEnvironment.js');
 const {createMotor,createPropeller,createMaterials}=await import('/src/lib/models/index.ts');
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setSize(730,560);renderer.setPixelRatio(1);renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,730/560,.1,50);camera.position.set(-2.6,1.6,-6.5);camera.lookAt(0,0,0);
 const m=createMaterials(),body=createMotor(m),prop=createPropeller(m);body.scale.setScalar(1.7);prop.scale.copy(body.scale);prop.position.z=-.79*1.7;scene.add(body,prop);
 const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),environment=pmrem.fromScene(room,.05);scene.environment=environment.texture;scene.environmentIntensity=.4;
 const key=new T.DirectionalLight('#fff0d9',2.2);key.position.set(-3,7,5);scene.add(key);const rim=new T.DirectionalLight('#b6cddd',1.8);rim.position.set(4,4,-5);scene.add(rim);scene.add(new T.AmbientLight('#ffffff',.16));
 prop.visible=false;renderer.render(scene,camera);const a=renderer.domElement.toDataURL();body.visible=false;prop.visible=true;renderer.render(scene,camera);const b=renderer.domElement.toDataURL();return [a,b];
});
for(const [i,name] of ['motor-body','propeller'].entries())writeFileSync('assets/brain/renders/'+name+'-layer.png',Buffer.from(result[i].split(',')[1],'base64'));
await browser.close();
