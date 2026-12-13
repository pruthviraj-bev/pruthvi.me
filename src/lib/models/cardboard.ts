import * as T from 'three';
import type {Materials} from './palette';

/** Original kraft-paper surfaces and four scored, independently hinged flaps. */
export function cardboard(box:T.Group,lid:T.Group,root:T.Group,m:Materials){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d')!,img=ctx.createImageData(512,512);let seed=82;
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<img.data.length;i+=4){const n=(rand()-.5)*24;img.data[i]=186+n;img.data[i+1]=143+n;img.data[i+2]=88+n;img.data[i+3]=255;}ctx.putImageData(img,0,0);
 for(let i=0;i<3600;i++){const x=rand()*512,y=rand()*512;ctx.strokeStyle=rand()>.5?'#dfb77b45':'#79543128';ctx.lineWidth=.4+rand()*.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+2+rand()*6,y+(rand()-.5)*3);ctx.stroke();}
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=4;
 const paper=new T.MeshStandardMaterial({map:texture,roughness:.94,metalness:0,bumpMap:texture,bumpScale:.008});
 const edge=new T.MeshStandardMaterial({color:'#80603A',roughness:1});
 m.cream.addEventListener('dispose',()=>{paper.dispose();edge.dispose();texture.dispose()});
 function panel(parent:T.Group,w:number,d:number){
  const panel=new T.Group();parent.add(panel);const mesh=new T.Mesh(new T.BoxGeometry(w,.042,d),paper);panel.add(mesh);
  // Visible sine-shaped fluting sandwiched between the two paper liners.
  function flute(length:number,z:number,rotate=false){
   const points:number[]=[],idx:number[]=[],count=Math.ceil(length/.065)*12;
   for(let i=0;i<=count;i++){const x=-length/2+length*i/count,y=.013*Math.sin(x/.065*Math.PI*2);points.push(x,y-.002,z,x,y+.002,z);if(i<count){const j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array((count+1)*4).fill(0),2));g.setIndex(idx);g.computeVertexNormals();const e=new T.Mesh(g,edge);e.material.side=T.DoubleSide;if(rotate)e.rotation.y=Math.PI/2;panel.add(e);
  }
  flute(w,d/2+.001);flute(w,-d/2-.001);flute(d,w/2+.001,true);flute(d,-w/2-.001,true);
  return panel;
 }
 panel(box,3.16,2.16).position.y=.025;
 for(const side of [-1,1]){const wall=panel(box,3.16,1.14);wall.rotation.x=Math.PI/2;wall.position.set(0,.615,side*1.06);const end=panel(box,2.08,1.14);end.rotation.set(Math.PI/2,0,Math.PI/2);end.position.set(side*1.56,.615,0);}
 // Preserve the legacy rear-lid pivot while exposing a common opening control.
 lid.position.set(0,1.245,1.06);panel(lid,3.13,1.04).position.z=-.52;
 const front=new T.Group(),left=new T.Group(),right=new T.Group();lid.name='flap-rear';front.name='flap-front';left.name='flap-left';right.name='flap-right';root.add(front,left,right);
 front.position.set(0,1.245,-1.06);panel(front,3.13,1.04).position.z=.52;
 for(const [group,sign]of [[left,-1],[right,1]] as const){group.position.set(sign*1.56,1.19,0);panel(group,1.52,2.075).position.x=-sign*.76;}
 // Scored paper necks join the wall rim to the raised major-flap folds.
 // Their height accommodates the inner flap thickness; the fold is connected,
 // rather than leaving the panel floating above the rim.
 for(const z of [-1.06,1.06]){
  const neck=new T.Mesh(new T.BoxGeometry(3.13,.061,.042),paper);
  neck.position.set(0,1.215,z);box.add(neck);
 }
 // Scores follow the actual flap hinges.
 function score(parent:T.Group,w:number,z:number){const line=new T.Mesh(new T.BoxGeometry(w,.003,.012),edge);line.position.set(0,.024,z);parent.add(line)}
 score(lid,3.05,-.025);score(front,3.05,.025);
 function hinge(t:number,a:number,b:number){const v=T.MathUtils.clamp((t-a)/(b-a),0,1);return v*v*(3-2*v);}
 // Outer major flaps clear the opening before inner minor flaps lift.
 // Absolute sampling reverses this order when closing; no accumulated impulses.
 function setOpening(t:number){const v=T.MathUtils.clamp(t,0,1);front.rotation.x=-2.28*hinge(v,0,.36);lid.rotation.x=2.10*hinge(v,.08,.46);left.rotation.z=2.18*hinge(v,.49,.80);right.rotation.z=-2.26*hinge(v,.66,1);}
 setOpening(0);return {setOpening,flaps:[lid,front,left,right]};
}
