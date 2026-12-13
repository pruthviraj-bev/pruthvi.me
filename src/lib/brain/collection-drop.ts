import * as T from 'three';
import {phase} from './timeline';

/** Height above contact: constant gravity, then two restitution-limited bounces.
 * Time is scroll time, so rewinding restores the same positions without a solver.
 */
export function fallHeight(time:number,height:number,duration:number,restitution=.16){
 if(time<=0)return height;
 if(time<duration)return height*(1-(time/duration)**2);
 let remaining=time-duration,bounceTime=2*duration*restitution,amplitude=height*restitution**2;
 for(let i=0;i<2;i++){if(remaining<bounceTime){const u=remaining/bounceTime;return 4*amplitude*u*(1-u)}remaining-=bounceTime;amplitude*=restitution**2;bounceTime*=restitution;}
 return 0;
}
export function localBounds(group:T.Object3D){
 group.updateWorldMatrix(true,true);const inverse=group.matrixWorld.clone().invert(),bounds=new T.Box3(),matrix=new T.Matrix4();
 group.traverse(o=>{if(o instanceof T.Mesh){o.geometry.computeBoundingBox();matrix.multiplyMatrices(inverse,o.matrixWorld);bounds.union(o.geometry.boundingBox!.clone().applyMatrix4(matrix));}});return bounds;
}
export const collectionFloor=.05;
export function createSalvageDrop(parts:T.Group[]){
 // Separate footprints inside the opening. The wire coil rests on the PCB.
 const restitution=[.18,.18,.10,.12,.08];
 const slots=[[-.82,-.65],[-.82,0],[-.82,.62],[0,-.66],[-.86,.60]];
 const rotations=parts.map((_,i)=>new T.Euler(i===3?Math.PI/2:0,0,0));
 const bounds=parts.map((part,i)=>localBounds(part).applyMatrix4(new T.Matrix4().makeRotationFromEuler(rotations[i])));
 const contact=parts.map((_,i)=>collectionFloor-bounds[i].min.y);
 contact[4]=contact[2]+bounds[2].max.y-bounds[4].min.y+.002;
 function sample(t:number){parts.forEach((part,i)=>{
  const start=i*.12,duration=.34,r=restitution[i],turn=phase(t,start,start+duration*.75);
  const height=(i===4?2.8:2.35)-contact[i];
  part.position.set(slots[i][0],contact[i]+fallHeight(t-start,height,duration,r),slots[i][1]);
  part.rotation.set(rotations[i].x+.10*(1-turn),.10*(i%2?1:-1)*(1-turn),.08*(i%2?1:-1)*(1-turn));
 });}
 return {sample,bounds,contact,slots};
}
