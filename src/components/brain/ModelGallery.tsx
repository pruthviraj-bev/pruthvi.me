import {Component,useEffect,useMemo,type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useThree} from '@react-three/fiber';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createRCCar,createMotor,createPropeller} from '../../lib/models/rc-car';
import {createESP32Project} from '../../lib/models/esp32-project';
import {radio,collectionBox,embeddedSystem,application} from '../../lib/models/narrative';
import {createMaterials} from '../../lib/models/palette';
export type GalleryState={model:string,angle:string,explosion:number,attach:number,lighting:string,wireframe:boolean};
type Link={state:GalleryState,update?:()=>void};
type Entry={root:T.Object3D,triangles:number,meshes:number,dispose:()=>void,apply:(v:number,attach:number)=>void};
function triCount(root:T.Object3D){
 let n=0,meshes=0;
 root.traverse(o=>{if(o instanceof T.Mesh){meshes++;const g=o.geometry;const c=g.index?g.index.count:g.attributes.position.count;n+=c/3*(o instanceof T.InstancedMesh?o.count:1);}});
 return {triangles:Math.round(n),meshes};
}
function Scene({link,ready}:{link:Link,ready:(stats:object)=>void}){
 const {gl,camera,invalidate,scene}=useThree();
 const models=useMemo(()=>{
  const list:Record<string,Entry>={};
  const add=(id:string,root:T.Object3D,apply:(v:number,a:number)=>void,dispose:()=>void)=>{const s=triCount(root);list[id]={root,triangles:s.triangles,meshes:s.meshes,apply,dispose};root.visible=false;};
  {const car=createRCCar(); // car creates and owns its materials; dispose via car.dispose()
   add('car',car.root,(v,a)=>car.setExplosion(v,a),()=>car.dispose());}
  {const m=createMaterials(),g=new T.Group();g.name='motor-study';g.add(createMotor(m));
   const p=createPropeller(m);p.name='study-propeller';p.position.z=-.79;g.add(p);g.scale.setScalar(2.4);g.position.y=1.7;g.rotation.y=.4;
   add('motor',g,(v,a)=>{p.visible=a>0;p.position.z=-.79-.8*(1-a);void v;},()=>{g.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});Object.values(m).forEach(x=>x.dispose());});}
  {const m=createMaterials(),poster=new T.TextureLoader().load('/prototype/brain/esp/cat-poster.webp');poster.colorSpace=T.SRGBColorSpace;
   const proj=createESP32Project(m,poster);
   add('esp32',proj.root,(v)=>proj.assemble(v),()=>proj.dispose());}
  {const m=createMaterials(),r=radio(m);
   add('radio',r.root,(v)=>{r.face.position.z=-.52*v;r.speaker.position.z=-.95*v;r.board.position.z=.18*v;r.knob.position.set(.98+.28*v,-.35,-.73-.82*v);r.antenna.rotation.z=-.08*v;},
    ()=>{r.root.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});r.textures.forEach(t=>{t.texture.dispose();t.material.dispose();});Object.values(m).forEach(x=>x.dispose());});}
  {const m=createMaterials(),b=collectionBox(m);
   add('box',b.root,(v)=>{
    b.lid.rotation.x=1.85*v;
    b.salvage.forEach((part,i)=>{const t=1-v;
     part.position.set(T.MathUtils.lerp(-2.1+i*.95,-.9+i*.43,t),T.MathUtils.lerp(2.6+(i%2)*.5,.42+(i%2)*.15,t),T.MathUtils.lerp(-1.4+(i%3)*.7,-.55+(i%3)*.5,t));
     part.rotation.set(t*.3,i*.6+t*.5,t*.2);});
   },()=>{b.root.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});Object.values(m).forEach(x=>x.dispose());});}
  {const m=createMaterials(),e=embeddedSystem(m);const links=e.root.getObjectByName('links');
   add('embedded',e.root,(v)=>{
    e.driver.position.x=2.9+1.1*v;e.power.position.set(4.7+1.2*v,-.1+.5*v,1.8+.8*v);
    e.controller.position.set(-.6*v,.2*v,0);if(links)links.visible=v<.02;e.ledMat.emissiveIntensity=v>.5?1.4:.15;
   },()=>{e.root.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});e.labels.forEach(t=>{t.texture.dispose();t.material.dispose();});Object.values(m).forEach(x=>x.dispose());e.ledMat.dispose();});}
  {const m=createMaterials(),a=application(m);
   add('software',a.root,(v)=>{
    a.ui.position.set(-2*v,.25*v,-1.1*v);a.logic.position.set(-.7*v,2.2*v,.2*v);a.state.position.set(1.1*v,-.65*v,.8*v);a.data.position.set(3*v,1.1*v,1.6*v);
    a.logic.scale.setScalar(1-.35*v);a.state.scale.setScalar(1-.35*v);a.data.scale.setScalar(1-.35*v);
    a.root.rotation.y=-.05+.23*v;a.draw(v);a.record.position.x=-1.1+1.1*v;a.token.position.x=-.8+1.6*v;
   },()=>{a.root.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()});a.textures.forEach(t=>{t.texture.dispose();t.material.dispose();});Object.values(m).forEach(x=>x.dispose());});}
  return list;
 },[]);
 const poses:Record<string,{target:Vec3,views:Record<string,Vec3>}> = POSES;
 useEffect(()=>{
  scene.background=new T.Color('#232527');
  const room=new RoomEnvironment();const generator=new T.PMREMGenerator(gl);const environment=generator.fromScene(room,.05);scene.environment=environment.texture;room.dispose();generator.dispose();
  const controls=new OrbitControls(camera,gl.domElement);controls.enableDamping=false;controls.enablePan=false;controls.enableZoom=false;controls.minDistance=4;controls.maxDistance=20;controls.minPolarAngle=.15;controls.maxPolarAngle=Math.PI*.73;const changed=()=>invalidate();controls.addEventListener('change',changed);
  const report=(extra:object={})=>ready({triangles:gl.info.render.triangles,calls:gl.info.render.calls,geometries:gl.info.memory.geometries,textures:gl.info.memory.textures,...extra});
  const update=()=>{
   const s=link.state;const entry=models[s.model]||models.car;
   for(const [id,e] of Object.entries(models))e.root.visible=id===s.model;
   entry.apply(s.explosion,s.attach);
   entry.root.traverse(o=>{if(o instanceof T.Mesh){const mats=Array.isArray(o.material)?o.material:[o.material];for(const mt of mats)if('wireframe' in mt)mt.wireframe=s.wireframe;}});
   const cinematic=s.lighting==='cinematic';
   (scene.background as T.Color)?.set(cinematic?'#191A1C':'#232527');scene.environmentIntensity=cinematic?.4:.55;
   const studio=scene.getObjectByName('rig-studio'),cine=scene.getObjectByName('rig-cinematic');
   if(studio)studio.visible=!cinematic;if(cine)cine.visible=cinematic;
   const pose=poses[s.model]||poses.car;const v=pose.views[s.angle]||pose.views.hero;
   camera.position.set(v[0],v[1],v[2]);controls.target.set(pose.target[0],pose.target[1],pose.target[2]);controls.update();invalidate();
   requestAnimationFrame(()=>report({modelTriangles:entry.triangles,modelMeshes:entry.meshes,model:s.model}));
  };
  link.update=update;update();
  gl.domElement.addEventListener('pointerup',()=>report());
  let alive=true;
  gl.compileAsync(scene,camera).then(()=>{if(alive){invalidate();requestAnimationFrame(()=>report());}}).catch(()=>{if(alive)invalidate();});
  return()=>{alive=false;link.update=undefined;controls.removeEventListener('change',changed);controls.dispose();scene.environment=null;environment.dispose();for(const e of Object.values(models)){scene.remove(e.root);e.dispose();}};
 },[gl,camera,scene,invalidate,models,link,ready]);
 return <>
  <primitive object={models.car.root}/><primitive object={models.motor.root}/><primitive object={models.esp32.root}/>
  <primitive object={models.radio.root}/><primitive object={models.box.root}/><primitive object={models.embedded.root}/><primitive object={models.software.root}/>
  <group name="rig-studio">
   <ambientLight intensity={.35}/>
   <directionalLight position={[-3,7,5]} intensity={2.0} color="#ffffff"/>
   <directionalLight position={[4,4,-5]} intensity={.6} color="#dfe6ea"/>
  </group>
  <group name="rig-cinematic" visible={false}>
   <ambientLight intensity={.16}/>
   <directionalLight position={[-3,7,5]} intensity={2.2} color="#fff0d9"/>
   <directionalLight position={[4,4,-5]} intensity={1.8} color="#b6cddd"/>
   <directionalLight position={[-4,0,-4]} intensity={.55} color="#e7bba0"/>
  </group>
 </>;
}
type Vec3=[number,number,number];
const POSES:Record<string,{target:Vec3,views:Record<string,Vec3>}> = {
 car:{target:[0,1.65,0],views:{hero:[-6.6,4.7,7.8],side:[0,3,10.7],front:[-10,3.3,.6],top:[0,14,.01]}},
 motor:{target:[0,1.7,0],views:{hero:[-5,3.8,-7],side:[-8,2.4,.2],front:[0,1.9,-9],top:[.1,10,.3]}},
 esp32:{target:[0,.6,0],views:{hero:[-6.4,6.8,9.2],front:[0,2.5,11],side:[11,2.5,.5],top:[.01,12,.01]}},
 radio:{target:[0,.4,0],views:{hero:[-4.5,3,-7.5],front:[0,1.2,-9],side:[8.5,1.5,0],top:[.01,10,.01]}},
 box:{target:[0,.8,0],views:{hero:[-6,4.5,-7.5],front:[0,2,-10],side:[10,2,0],top:[.01,11,.01]}},
 embedded:{target:[1.6,.3,.3],views:{hero:[-4.5,5.5,-9],front:[1.6,2,-10.5],side:[10.5,2.5,.3],top:[1.6,11,.31]}},
 software:{target:[0,.5,.45],views:{hero:[-6,4.5,-8.5],front:[0,1.5,-10],side:[10,2,.45],top:[.01,11,.46]}},
};
class GraphicsBoundary extends Component<{children:ReactNode,onFailure:()=>void},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFailure()}
 render(){return this.state.failed?null:this.props.children}
}
export function mount(host:HTMLElement,state:GalleryState){
 const root=createRoot(host);const link:Link={state};
 const ready=(stats:object)=>{host.dataset.ready='true';host.dataset.stats=JSON.stringify(stats);host.dispatchEvent(new CustomEvent('gallerystats',{detail:stats}));};
 root.render(<GraphicsBoundary onFailure={()=>host.dispatchEvent(new Event('galleryfailed'))}><Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[-6.6,4.7,7.8],fov:36,near:.1,far:80}} gl={{antialias:true,alpha:false,preserveDrawingBuffer:true}}><Scene link={link} ready={ready}/></Canvas></GraphicsBoundary>);
 return {update(next:GalleryState){link.state=next;link.update?.()},dispose(){root.unmount()}};
}
