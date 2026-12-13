import {Component,useEffect,useMemo,type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useThree} from '@react-three/fiber';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createExpansion} from '../../lib/brain/expansion';
import {createRCCar} from '../../lib/models';
import {phase,track,cameraKeys,targetKeys,partWindows} from '../../lib/brain/timeline';
export type StoryInput={progress:number,refresh?:()=>void,metrics?:()=>object,screenQuad?:()=>number[][]};
function dust(){
 const g=new T.BufferGeometry(),positions:number[]=[],colors:number[]=[];let seed=712;
 const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<90;i++){positions.push((rnd()-.5)*32,(rnd()-.5)*16,-18+rnd()*26);const c=new T.Color(i%5===0?'#C9A181':'#97A5AF');colors.push(c.r,c.g,c.b)}
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 return new T.Points(g,new T.PointsMaterial({size:.021,vertexColors:true,transparent:true,opacity:.45,depthWrite:false,sizeAttenuation:true}));
}
function World({input,ready,fail}:{input:StoryInput,ready:()=>void,fail:()=>void}){
 const {camera,scene,gl,invalidate,size}=useThree();const car=useMemo(createRCCar,[]);const expansion=useMemo(()=>createExpansion(car.materials),[car]);
 const particles=useMemo(dust,[]);const parts=useMemo(()=>car.root.children.map(group=>({group,base:group.position.clone()})),[car]);
 useEffect(()=>{
  const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(gl),env=pmrem.fromScene(room,.04);room.dispose();pmrem.dispose();scene.environment=env.texture;scene.environmentIntensity=.40;
  
  const worldMotor=new T.Vector3(),destination=new T.Vector3(.6,1.7,0),scratch=new T.Vector3();
  const key=scene.getObjectByName('story-key') as T.DirectionalLight;
  const rim=scene.getObjectByName('story-rim') as T.DirectionalLight;
  const update=()=>{
   const global=input.progress,p=Math.min(1,global/.34),focus=phase(p,.80,.94);
   car.root.position.set(4*focus,-.35*focus,11*focus);car.root.rotation.y=-.12*(1-phase(p,.52,.72));if(global>.34){const ex=phase(global,.34,.385);car.root.position.set(4+18*ex,-.35-8*ex,11+30*ex);car.root.rotation.y=.4*ex;}car.root.updateMatrixWorld(true);
   for(const {group,base} of parts){const w=partWindows[group.name];group.position.copy(base);group.rotation.set(0,0,0);group.scale.setScalar(1);if(w){const t=phase(p,w[0],w[1]);group.position.addScaledVector(scratch.set(w[2],w[3],w[4]),t);if(group.name==='shell')group.rotation.z=-.10*t;}}
   car.root.updateMatrixWorld(true);car.motor.getWorldPosition(worldMotor);worldMotor.lerp(destination,focus);car.motor.position.copy(car.root.worldToLocal(worldMotor));car.motor.scale.setScalar(1+focus*.55);car.motor.rotation.y=focus*.28;
   car.motor.visible=global<.34;
   const attach=phase(p,.855,.955);car.propeller.visible=p>.84;car.propeller.position.copy(car.motor.position);scratch.set(0,0,-.79-1.5*(1-attach)).multiplyScalar(car.motor.scale.x).applyAxisAngle(T.Object3D.DEFAULT_UP,car.motor.rotation.y);car.propeller.position.add(scratch);car.propeller.scale.copy(car.motor.scale);car.propeller.rotation.set(0,car.motor.rotation.y,phase(p,.925,1)*Math.PI*.75);if(global>=.34){car.motor.visible=false;car.propeller.visible=false;}
   const c=track(p,cameraKeys),target=track(p,targetKeys);camera.position.set(c[0],c[1],c[2]);camera.lookAt(target[0],target[1],target[2]);
   const lens=camera as T.PerspectiveCamera;lens.fov=37-3*phase(p,.65,.82);lens.setViewOffset(size.width,size.height,-size.width*(.15-.08*focus),size.height*.12*(1-phase(p,.34,.43)),size.width,size.height);lens.updateProjectionMatrix();
   particles.position.set(0,.15*phase(p,.4,.85),1.5*phase(p,.4,1));particles.rotation.y=.05*phase(p,.4,1);
   car.root.visible=global<.375;expansion.root.visible=global>=.34;
   if(global>=.34)expansion.sample(global,camera,size.width,size.height);
   particles.position.x=20*phase(global,.46,.85);
   key.intensity=2.2+.4*phase(p,.56,.77);rim.intensity=1.8+.7*focus;invalidate();
  };
  input.screenQuad=()=>{camera.updateMatrixWorld(true);return expansion.project.screenQuad(camera).map(v=>[(v[0]+1)*size.width/2,(1-v[1])*size.height/2])};
  input.refresh=update;input.metrics=()=>{camera.updateMatrixWorld(true);car.root.updateMatrixWorld(true);expansion.root.updateMatrixWorld(true);return {triangles:gl.info.render.triangles,calls:gl.info.render.calls,geometries:gl.info.memory.geometries,textures:gl.info.memory.textures,pose:{camera:camera.matrixWorld.toArray(),projection:camera.projectionMatrix.toArray(),motor:(input.progress<.34?car.motor:expansion.motor).matrixWorld.toArray(),propeller:(input.progress<.34?car.propeller:expansion.propeller).matrixWorld.toArray(),board:expansion.project.board.position.toArray(),lcd:expansion.project.lcd.position.toArray(),buttons:expansion.project.buttons.map(b=>b.position.toArray()),power:expansion.project.screenMaterial.emissiveIntensity}}};update();let alive=true;
  // Signal the first real rendered frame. Async compilation polling can outlive disposal.
  let reported=false;const meshes:T.Mesh[]=[];[car.root,expansion.root].forEach(root=>root.traverse(o=>{if(o instanceof T.Mesh)meshes.push(o)}));
  const afterFrame=()=>{if(!reported&&alive){reported=true;queueMicrotask(()=>{if(alive)ready()})}};meshes.forEach(mesh=>mesh.onAfterRender=afterFrame);invalidate();
  return()=>{alive=false;meshes.forEach(mesh=>mesh.onAfterRender=()=>{});input.screenQuad=undefined;input.metrics=undefined;input.refresh=undefined;scene.environment=null;env.dispose()};
 },[camera,scene,gl,invalidate,size,input,car,expansion,particles,parts,ready,fail]);
 useEffect(()=>()=>{expansion.dispose();car.dispose();particles.geometry.dispose();particles.material.dispose()},[car,expansion,particles]);
 return <><color attach="background" args={['#191A1C']}/><fog attach="fog" args={['#191A1C',11,27]}/><ambientLight intensity={.16}/><directionalLight name="story-key" position={[-3,7,5]} color="#fff0d9" intensity={2.2}/><directionalLight name="story-rim" position={[4,4,-5]} color="#b6cddd" intensity={1.8}/><directionalLight position={[-4,0,-4]} color="#e7bba0" intensity={.55}/><primitive object={car.root}/><primitive object={particles}/><primitive object={expansion.root}/></>;
}
class Boundary extends Component<{children:ReactNode,fail:()=>void},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}componentDidCatch(){this.props.fail()}render(){return this.state.failed?null:this.props.children}}
export function mount(host:HTMLElement,input:StoryInput){
 const root=createRoot(host);const ready=()=>host.dispatchEvent(new Event('storyready'));const fail=()=>host.dispatchEvent(new Event('storyfailed'));
 root.render(<Boundary fail={fail}><Canvas frameloop="demand" dpr={[1,1.4]} camera={{fov:37,near:.1,far:70}} gl={{antialias:true,alpha:false}}><World input={input} ready={ready} fail={fail}/></Canvas></Boundary>);
 return()=>root.unmount();
}
