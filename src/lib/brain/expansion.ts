import * as T from 'three';
import {createSalvageDrop,localBounds,fallHeight,collectionFloor} from './collection-drop';
import {createESP32Project} from '../models/esp32-project';
import type {Materials} from '../models/palette';
import {createMotor,createPropeller} from '../models/rc-car';
import {radio,collectionBox,application} from '../models/narrative';
import {phase,track,cameraKeys,targetKeys} from './timeline';
export const expandedCamera=[[.34,...cameraKeys.at(-1)!.slice(1)],[.385,-5,5.2,-2],[.405,-5,5.2,-2],[.455,4,4.8,.5],[.49,4,6.6,.5],[.535,4,6.6,.5],[.575,7,10,18],[.61,11,7.8,15],[.65,12.5,7,15],[.69,16.1,4.3,11],[.715,17,5,13],[.765,18,5,-3],[.86,18,5,-4],[1,18,5,-3]];
export const expandedTarget=[[.34,...targetKeys.at(-1)!.slice(1)],[.385,0,1.8,8],[.405,0,1.8,8],[.455,8,1.7,8],[.49,8,1.7,8],[.535,8,1.7,8],[.575,18,1.5,8],[.61,18,1.8,8],[.65,18,1.6,8],[.69,16.28,2.845,6.07],[.715,18,2.2,8],[.765,25,1.7,8],[.86,25,1.7,8],[1,25,2.0,8]];
export function createExpansion(m:Materials){
 const root=new T.Group(),r=radio(m),box=collectionBox(m),system=createESP32Project(m),app=application(m);
 root.name='curiosity-to-present';r.root.position.set(0,1.8,8);box.root.position.set(8,.6,8);system.root.position.set(18,1,8);app.root.position.set(25,1.7,8);
 const motor=createMotor(m),prop=createPropeller(m);root.add(r.root,box.root,system.root,app.root,motor,prop);
 const s=new T.Vector3(),drops=createSalvageDrop(box.salvage);
 const motorStart=new T.Quaternion().setFromEuler(new T.Euler(0,.28,0)),motorRest=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),bladeSpin=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI*.75);
 const combined=localBounds(motor).union(localBounds(prop).applyMatrix4(new T.Matrix4().compose(new T.Vector3(0,0,-.79),bladeSpin,new T.Vector3(1,1,1))));
 combined.applyMatrix4(new T.Matrix4().compose(new T.Vector3(),motorRest,new T.Vector3(.48,.48,.48)));
 const motorContact=collectionFloor-combined.min.y;
 function sample(p:number,camera:T.Camera,width:number,height:number){
  root.visible=p>=.34;r.root.visible=p<.455;box.root.visible=p>=.395&&p<.62;system.root.visible=p>=.535&&p<.79;app.root.visible=p>=.70;motor.visible=p<.515;prop.visible=p<.515;
  const rin=phase(p,.34,.385);r.root.position.set(T.MathUtils.lerp(-3.5,0,rin),T.MathUtils.lerp(3.0,1.8,rin),T.MathUtils.lerp(32,8,rin));r.root.position.x+=12*phase(p,.405,.465);r.root.position.y-=8*phase(p,.405,.465);r.root.position.z+=25*phase(p,.405,.465);r.root.rotation.y=.5*(1-rin);
  box.root.position.set(8,.6-12*(1-phase(p,.395,.425))-10*phase(p,.540,.600),8);
  const explode=phase(p,.375,.405);r.face.position.z=-.52*explode;r.speaker.position.z=-.95*explode;r.board.position.z=.18*explode;r.knob.position.set(.98+.28*explode,-.35,-.73-.82*explode);r.antenna.rotation.z=-.08*explode;
  box.setOpening(phase(p,.410,.462)*(1-phase(p,.495,.540)));
  drops.sample((p-.463)/.035);
  const motorPos=track(p,[[.34,.6,1.7,0],[.355,2.2,1.2,3.5],[.40,-3,1.0,7],[.425,-4,3,12],[.455,6,3.6,13],[.468,8.78,3.6,8.15]]);motor.position.set(motorPos[0],motorPos[1],motorPos[2]);
  motor.scale.setScalar(track(p,[[.34,1.55],[.355,.95],[.375,.60],[.455,.60],[.468,.48]])[0]);
  motor.quaternion.slerpQuaternions(motorStart,motorRest,phase(p,.455,.468));
  if(p>=.468)motor.position.copy(box.root.position).add(s.set(.78,motorContact+fallHeight(p-.472,3.0-motorContact,.014,.14),.15));
  prop.position.copy(motor.position).add(s.set(0,0,-.79*motor.scale.x).applyQuaternion(motor.quaternion));prop.quaternion.copy(motor.quaternion).multiply(bladeSpin);prop.scale.copy(motor.scale);
  system.root.position.set(18-6*phase(p,.705,.775),1-10*phase(p,.705,.775),8+4*phase(p,.705,.775));
  app.root.position.set(25,1.7-12*(1-phase(p,.70,.77)),8);
  system.assemble(Math.min(1,Math.max(0,(p-.545)/.125)));
  // Start the base below the camera, then join the existing assembly track.
  // Only the breadboard moves here; later components keep their own entrances.
  system.breadboard.position.y-=12*(1-phase(p,.535,.550));
  const layers=phase(p,.765,.865);app.ui.position.set(-2*layers,.25*layers,-1.1*layers);app.logic.position.set(-.7*layers,2.2*layers,.2*layers);app.state.position.set(1.1*layers,-.65*layers,.8*layers);app.data.position.set(3*layers,1.1*layers,1.6*layers);app.logic.scale.setScalar(1-.35*layers);app.state.scale.setScalar(1-.35*layers);app.data.scale.setScalar(1-.35*layers);
  app.root.rotation.y=-.05+.23*layers+track(p,[[.70,2.2],[.73,1.8],[.75,.6],[.77,0]])[0];app.draw(phase(p,.895,.965));app.record.position.x=-1.1+1.1*phase(p,.94,.96);app.token.position.x=-.8+1.6*phase(p,.92,.95);app.gate.scale.setScalar(1+.15*phase(p,.91,.93)*(1-phase(p,.94,.96)));app.cursor.position.set(-1.5+1.45*phase(p,.87,.90),-.65,-1.32);
  const c=track(p,expandedCamera),t=track(p,expandedTarget);camera.position.set(c[0],c[1],c[2]);camera.lookAt(t[0],t[1],t[2]);const lens=camera as T.PerspectiveCamera;lens.fov=34+6*phase(p,.34,.76);
  const offset=track(p,[[.34,.07],[.385,-.14],[.405,-.14],[.455,.10],[.535,.10],[.575,-.14],[.65,-.12],[.69,0],[.765,.14],[1,.14]])[0];lens.setViewOffset(width,height,-width*offset,0,width,height);lens.updateProjectionMatrix();
 }
 function dispose(){root.remove(system.root);root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Mesh)o.geometry.dispose()});[...r.textures,...app.textures].forEach(v=>{v.texture.dispose();v.material.dispose()});system.dispose()}
 return {root,sample,dispose,project:system,motor,propeller:prop};
}
