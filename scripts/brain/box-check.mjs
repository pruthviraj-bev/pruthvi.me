import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath(),args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({reducedMotion:'reduce'});await page.goto(process.env.DEV_ORIGIN||'http://127.0.0.1:4321/prototype/brain-story/');
 const result=await page.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js');const {OBB}=await import('/node_modules/three/examples/jsm/math/OBB.js');const {RoomEnvironment}=await import('/node_modules/three/examples/jsm/environments/RoomEnvironment.js');const {createMaterials}=await import('/src/lib/models/palette.ts');const {collectionBox}=await import('/src/lib/models/narrative.ts');
  const materials=createMaterials(),box=collectionBox(materials);box.salvage.forEach(g=>g.visible=false);
  // Test actual panel meshes, including their thickness and full world transforms.
  const panels=box.flaps.map(f=>{let mesh;f.traverse(o=>{if(o.isMesh&&o.material.map)mesh=o});mesh.geometry.computeBoundingBox();return mesh});
  for(let i=0;i<=200;i++){box.setOpening(i/200);box.root.updateMatrixWorld(true);const volumes=panels.map(mesh=>new OBB().fromBox3(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)if(volumes[a].intersectsOBB(volumes[b]))throw Error(`Flaps intersect at ${i/200}: ${box.flaps[a].name}/${box.flaps[b].name}`);}
  box.setOpening(.63);const pose=box.flaps.map(g=>g.rotation.toArray());box.setOpening(1);box.setOpening(0);box.setOpening(.63);if(JSON.stringify(pose)!==JSON.stringify(box.flaps.map(g=>g.rotation.toArray())))throw Error('Flap reversal mismatch');
  const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(960,700);gl.setClearColor('#191A1C');gl.toneMapping=T.ACESFilmicToneMapping;const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,960/700,.1,40);camera.position.set(-4,3.4,-5);camera.lookAt(0,.95,0);scene.add(box.root);const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(gl),env=pmrem.fromScene(room,.04);scene.environment=env.texture;scene.environmentIntensity=.4;scene.add(new T.AmbientLight('#ffffff',.3));for(const [position,color,intensity]of [[[-3,7,-5],'#fff0d9',2.2],[[4,4,5],'#b6cddd',1.8]]){const light=new T.DirectionalLight(color,intensity);light.position.set(...position);scene.add(light)}
  const frames=[];for(const t of [0,.2,.4,.6,.8,1]){box.setOpening(t);gl.render(scene,camera);frames.push([t,gl.domElement.toDataURL()]);}
  box.root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});Object.values(materials).forEach(m=>m.dispose());env.dispose();pmrem.dispose();room.dispose();gl.dispose();return frames;
 });
 mkdirSync('screenshots/brain-box',{recursive:true});for(const [t,data]of result)writeFileSync(`screenshots/brain-box/flaps-${t}.png`,Buffer.from(data.split(',')[1],'base64'));console.log('201 poses collision-free; deterministic reversal passed; six review views saved');
}finally{await browser.close()}
