import {Component,useEffect,useMemo,type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas,useThree} from '@react-three/fiber';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createRCCar,createMotor,createPropeller} from '../../lib/models/rc-car';
export type ReviewState={explosion:number,angle:string,object:string,attach:number};
type Link={state:ReviewState,update?:()=>void};
function Scene({link,ready}:{link:Link,ready:(stats:object)=>void}){
 const {gl,camera,invalidate,scene}=useThree();
 const car=useMemo(createRCCar,[]);
 const motor=useMemo(()=>{const g=new T.Group();g.name='motor-study';g.add(createMotor(car.materials));const p=createPropeller(car.materials);p.name='study-propeller';p.position.z=-.79;g.add(p);g.scale.setScalar(2.4);g.position.y=1.7;g.rotation.y=.4;return g},[car]);
 useEffect(()=>{
  const room=new RoomEnvironment();const generator=new T.PMREMGenerator(gl);const environment=generator.fromScene(room,.05);scene.environment=environment.texture;scene.environmentIntensity=.42;room.dispose();generator.dispose();
  const controls=new OrbitControls(camera,gl.domElement);controls.target.set(0,1.65,0);controls.enableDamping=false;controls.enablePan=false;controls.enableZoom=false;controls.minDistance=5;controls.maxDistance=17;controls.minPolarAngle=.15;controls.maxPolarAngle=Math.PI*.73;const changed=()=>invalidate();controls.addEventListener('change',changed);
  const update=()=>{
   const s=link.state;car.setExplosion(s.explosion,s.attach);car.root.visible=s.object==='car';motor.visible=s.object==='motor';
   const p=motor.getObjectByName('study-propeller')!;p.visible=s.attach>0;p.position.z=-.79-.8*(1-s.attach);
   const poses:Record<string,number[]>={hero:[-6.6,4.7,7.8],side:[0,3,10.7],front:[-10,3.3,.6],top:[0,14,.01],rear:[7,4.2,8]};
   const motorPoses:Record<string,number[]>={hero:[-5,3.8,-7],side:[-8,2.4,.2],front:[0,1.9,-9],top:[.1,10,.3]};
   const v=(s.object==='motor'?motorPoses[s.angle]:poses[s.angle])||poses.hero;camera.position.set(v[0],v[1],v[2]);controls.target.set(s.object==='motor'?0:.10,s.object==='motor'?1.7:1.65,0);controls.update();invalidate();
  };
  link.update=update;update();
  const report=()=>{ready({triangles:gl.info.render.triangles,calls:gl.info.render.calls,geometries:gl.info.memory.geometries,textures:gl.info.memory.textures});};
  gl.domElement.addEventListener('pointerup',report);
  let alive=true;gl.compileAsync(scene,camera).then(()=>{if(alive){invalidate();requestAnimationFrame(report)}}).catch(()=>{if(alive)invalidate()});
  return()=>{alive=false;link.update=undefined;controls.removeEventListener('change',changed);controls.dispose();gl.domElement.removeEventListener('pointerup',report);scene.environment=null;environment.dispose();car.dispose();motor.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})};
 },[gl,camera,scene,car,motor,link,invalidate,ready]);
 return <>
  <color attach="background" args={['#191A1C']}/>
  <ambientLight intensity={.18}/>
  <directionalLight position={[-3,7,5]} intensity={2.2} color="#fff1d8"/>
  <directionalLight position={[4,4,-5]} intensity={2.0} color="#b6cddd"/>
  <directionalLight position={[-4,1,-3]} intensity={1} color="#fff1e5"/>
  <primitive object={car.root}/><primitive object={motor}/>
 </>;
}
class GraphicsBoundary extends Component<{children:ReactNode,onFailure:()=>void},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFailure()}
 render(){return this.state.failed?null:this.props.children}
}
export function mount(host:HTMLElement,state:ReviewState){
 const root=createRoot(host);const link:Link={state};
 const ready=(stats:object)=>{host.dataset.ready='true';host.dispatchEvent(new CustomEvent('modelready',{detail:stats}));};
 root.render(<GraphicsBoundary onFailure={()=>host.dispatchEvent(new Event('modelfailed'))}><Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[-7,5.1,8.4],fov:36,near:.1,far:80}} gl={{antialias:true,alpha:false,preserveDrawingBuffer:true}}><Scene link={link} ready={ready}/></Canvas></GraphicsBoundary>);
 return {update(next:ReviewState){link.state=next;link.update?.()},dispose(){root.unmount()}};
}
