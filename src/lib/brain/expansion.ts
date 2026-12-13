import * as T from 'three';
import {createESP32Project} from '../models/esp32-project';
import type {Materials} from '../models/palette';
import {createMotor,createPropeller} from '../models/rc-car';
import {radio,collectionBox,application} from '../models/narrative';
import {phase,track} from './timeline';
export const expandedCamera=[[.34,-5.5,3.2,-6.5],[.39,-4.6,3.6,1.8],[.43,2.5,4.8,0],[.49,4,4.8,.5],[.55,10,3.4,1],[.59,11,7.8,15],[.65,12.5,7,15],[.69,16.1,4.3,11],[.725,16.28,3.03,7.9],[.728,16.28,2.89,6.4],[.729,20,4,0],[.75,20,4,0],[.86,21,4.5,0],[1,20.7,4,0]];
export const expandedTarget=[[.34,1,1.8,.8],[.39,0,2.0,8],[.43,8,1.7,8],[.49,8,1.7,8],[.55,13,1.5,8],[.59,18,1.8,8],[.65,18,1.6,8],[.69,16.28,2.845,6.07],[.725,16.28,2.845,6.07],[.728,16.28,2.845,6.07],[.729,25,1.7,8],[.75,25,1.7,8],[.86,25,1.7,8],[1,25,2.0,8]];
export function createExpansion(m:Materials){
 const root=new T.Group(),r=radio(m),box=collectionBox(m),system=createESP32Project(m),app=application(m);
 root.name='curiosity-to-present';r.root.position.set(0,1.8,8);box.root.position.set(8,.6,8);system.root.position.set(18,1,8);app.root.position.set(25,1.7,8);
 const motor=createMotor(m),prop=createPropeller(m);root.add(r.root,box.root,system.root,app.root,motor,prop);
 const s=new T.Vector3();
 function sample(p:number,camera:T.Camera,width:number,height:number){
  root.visible=p>=.34;r.root.visible=p<.435;box.root.visible=p>=.407&&p<.545;system.root.visible=p>=.535&&p<.735;app.root.visible=p>=.728;motor.visible=p<.515;prop.visible=p<.515;
  const rin=phase(p,.34,.385);r.root.position.set(T.MathUtils.lerp(-3.5,0,rin),T.MathUtils.lerp(3.0,1.8,rin),T.MathUtils.lerp(13,8,rin));r.root.rotation.y=.5*(1-rin);
  const explode=phase(p,.375,.405);r.face.position.z=-.52*explode;r.speaker.position.z=-.95*explode;r.board.position.z=.18*explode;r.knob.position.set(.98+.28*explode,-.35,-.73-.82*explode);r.antenna.rotation.z=-.08*explode;
  box.lid.rotation.x=1.7*phase(p,.415,.44)*(1-phase(p,.48,.51));
  box.salvage.forEach((part,i)=>{const t=phase(p,.435+i*.007,.48+i*.005);part.position.set(T.MathUtils.lerp(-2.1+i*.95,-.9+i*.43,t),T.MathUtils.lerp(2.6+(i%2)*.5,.42+(i%2)*.15,t),T.MathUtils.lerp(-1.4+(i%3)*.7,-.55+(i%3)*.5,t));part.rotation.set(t*.3,i*.6+t*.5,t*.2)});
  const motorPos=track(p,[[.34,.6,1.7,0],[.355,2.2,1.2,3.5],[.40,3,1.6,7],[.465,8,2.3,8],[.495,8,1.05,8],[.56,8,1.0,8]]);motor.position.set(motorPos[0],motorPos[1],motorPos[2]);motor.rotation.y=.28;motor.scale.setScalar(track(p,[[.34,1.55],[.355,.95],[.375,.60],[.47,.58],[.495,.48],[.56,.48]])[0]);
  const angle=Math.PI*.75;
  prop.position.copy(motor.position).add(s.set(0,0,-.79*motor.scale.x).applyAxisAngle(T.Object3D.DEFAULT_UP,.28));prop.rotation.set(0,.28,angle);prop.scale.copy(motor.scale);
  system.assemble(Math.min(1,Math.max(0,(p-.545)/.125)));
  const layers=phase(p,.765,.865);app.ui.position.set(-2*layers,.25*layers,-1.1*layers);app.logic.position.set(-.7*layers,2.2*layers,.2*layers);app.state.position.set(1.1*layers,-.65*layers,.8*layers);app.data.position.set(3*layers,1.1*layers,1.6*layers);app.logic.scale.setScalar(1-.35*layers);app.state.scale.setScalar(1-.35*layers);app.data.scale.setScalar(1-.35*layers);
  app.root.rotation.y=-.05+.23*layers;app.draw(phase(p,.895,.965));app.record.position.x=-1.1+1.1*phase(p,.94,.96);app.token.position.x=-.8+1.6*phase(p,.92,.95);app.gate.scale.setScalar(1+.15*phase(p,.91,.93)*(1-phase(p,.94,.96)));app.cursor.position.set(-1.5+1.45*phase(p,.87,.90),-.65,-1.32);
  const c=track(p,expandedCamera),t=track(p,expandedTarget);camera.position.set(c[0],c[1],c[2]);camera.lookAt(t[0],t[1],t[2]);const lens=camera as T.PerspectiveCamera;lens.fov=34+6*phase(p,.34,.76);
  const offset=track(p,[[.34,.07],[.39,-.10],[.445,.10],[.61,.18],[.69,0],[.75,0],[1,0]])[0];lens.setViewOffset(width,height,-width*offset,0,width,height);lens.updateProjectionMatrix();
 }
 function dispose(){root.remove(system.root);root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Mesh)o.geometry.dispose()});[...r.textures,...app.textures].forEach(v=>{v.texture.dispose();v.material.dispose()});system.dispose()}
 return {root,sample,dispose,project:system};
}
