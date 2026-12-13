import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function rounded(x:number,y:number,z:number,r=.04){return new RoundedBoxGeometry(x,y,z,Math.max(x,y,z)<.19?1:2,Math.min(r,x/3,y/3,z/3));}
export function outline(points:number[][],depth:number,bevel=.025){
  const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:12});g.translate(0,0,-depth/2);return g;
}
export function tube(points:number[][],radius=.018){return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p as [number,number,number]))),32,radius,7,false);}
export function patch(points:number[][]){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g;
}
// [x, halfWidth, topY] stations, front = -x. Longer windshield slope and a
// lower, rounder nose than the first pass; span and heights stay compatible
// with the existing glazing/arch call sites in rc-car.ts.
const sections=[[-2.05,.55,1.08],[-1.95,.68,1.18],[-1.55,.76,1.26],[-1.05,.79,1.36],[-.45,.77,1.94],[.45,.76,2.00],[.95,.74,1.62],[1.45,.71,1.38],[1.85,.66,1.28],[1.94,.55,1.20]];
export function bodyPoint(x:number,a:number,offset=0){
 let j=0;while(j<sections.length-2&&x>sections[j+1][0])j++;
 const f=T.MathUtils.clamp((x-sections[j][0])/(sections[j+1][0]-sections[j][0]),0,1);
 const p=sections[j],q=sections[j+1];
 const w=T.MathUtils.lerp(p[1],q[1],f),h=T.MathUtils.lerp(p[2],q[2],f);
 return [x,1.04+(h-1.04)*Math.pow(Math.sin(a),.34)+offset, (w+offset)*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.46)];
}
export function glazing(xLower:number,xUpper:number,xTopLower:number,xTopUpper:number,aLower:number,aUpper:number){
 const v:number[]=[],uv:number[]=[],idx:number[]=[];const nx=12,ny=8;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const y=j/ny,x=i/nx;const a=T.MathUtils.lerp(aLower,aUpper,y);
  v.push(...bodyPoint(T.MathUtils.lerp(T.MathUtils.lerp(xLower,xUpper,x),T.MathUtils.lerp(xTopLower,xTopUpper,x),y),a,.012));uv.push(x,y);
 }
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;idx.push(a,b,a+1,a+1,b,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
// A continuous double skin, curved shoulders and an open underside.
export function coachwork(){
 const vertices:number[]=[],indices:number[]=[],uv:number[]=[];const n=21;
 for(let skin=0;skin<2;skin++)for(let j=0;j<sections.length;j++)for(let i=0;i<n;i++){
  const p=bodyPoint(sections[j][0],Math.PI*i/(n-1));
  p[1]-=skin*.05;p[2]*=skin?.94:1;vertices.push(...p);uv.push(j/7,i/(n-1));
 }
 const row=sections.length*n;
 for(let k=0;k<2;k++)for(let j=0;j<sections.length-1;j++)for(let i=0;i<n-1;i++){
 const a=k*row+j*n+i,b=a+n;if(k===0)indices.push(a,a+1,b,b,a+1,b+1);else indices.push(a,b,a+1,b,b+1,a+1);
 }
 for(let j=0;j<sections.length-1;j++)for(const i of [0,n-1]){const a=j*n+i,b=a+n;indices.push(a,a+row,b,b,a+row,b+row)}
 for(const j of [0,sections.length-1])for(let i=0;i<n-1;i++){const a=j*n+i;indices.push(a,a+1,a+row,a+1,a+1+row,a+row)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
