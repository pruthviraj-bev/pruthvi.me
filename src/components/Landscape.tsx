import {useEffect, useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas, useThree} from '@react-three/fiber';
import * as T from 'three';

// Source pixels measured from the top left. The principal point is the
// centre of the painted planetary arc, outside the visible frame.
const W=1672, H=941, cx=790, cy=-24, focal=1450, limb=795, tangent=80;
const distance=tangent*(1+(limb/focal)**2);
const radius=Math.sqrt(distance*(distance-tangent));
const ramp=(x:number)=>T.MathUtils.smoothstep(x,0,1);

function relief(){
  const mesh=new T.PlaneGeometry(1,1,180,120);
  const {position,uv}=mesh.attributes;
  for(let i=0;i<position.count;i++){
    const x=uv.getX(i)*W, y=(1-uv.getY(i))*H;
    // Inverse depth rises across the valley, then steepens on the left cliff.
    const far=ramp((y-570)/165);
    const near=ramp((y-688)/260);
    const cliff=ramp((y-350)/360)*ramp((530-x)/430);
    const z=1/(1/tangent+far*.025+near*.059+cliff*.021);
    position.setXYZ(i,(x-cx)*z/focal,(cy-y)*z/focal,-z);
  }
  return mesh;
}

const project = `
  varying vec2 source;
  varying vec3 facing;
  uniform float angle;
  void main(){
    vec3 n=normalize(position);
    vec3 rotated=mat3(cos(angle),0.,sin(angle),0.,1.,0.,-sin(angle),0.,cos(angle))*n;
    vec3 p=rotated*${radius} - vec3(0.,0.,${distance});
    facing=rotated;
    // Keep the thin lit limb registered with the sky at grazing angles.
    float mask=smoothstep(0.,.36,dot(rotated,normalize(-p)));
    vec3 samplePos=mix(rotated,n,mask)*${radius}-vec3(0.,0.,${distance});
    source=(vec2(790.,965.)+1450.*samplePos.xy/(-samplePos.z))/vec2(1672.,941.);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`;
const surface = `
  varying vec2 source;
  varying vec3 facing;
  uniform sampler2D art;
  uniform float travel;
  void main(){
    vec3 n=normalize(facing);
    vec3 paint=texture2D(art,source).rgb;
    float sun=dot(n,normalize(vec3(.68,-.73,-.31)));
    float rim=pow(1.-max(0.,dot(n,normalize(vec3(0.,0.,${distance})-n*${radius}))),4.);
    vec3 light=vec3(1.,.71,.43)*rim*max(0.,sun);
    vec3 color=paint*(1.+travel*.24*sun)+.055*light;
    float area=smoothstep(.18,.48,source.x)*smoothstep(.38,.51,source.y);
    gl_FragColor=vec4(color,area);
    #include <colorspace_fragment>
  }`;

export type Pose={travel:number,x:number,y:number,redraw?:()=>void};
function Scene({pose,texture,ready}:{pose:Pose,texture:T.Texture,ready:()=>void}){
  const {camera,gl,invalidate,size}=useThree();
  const land=useMemo(relief,[]);
  const uniforms=useMemo(()=>({art:{value:texture},angle:{value:0},travel:{value:0}}),[texture]);
  useEffect(()=>{
    const lens=camera as T.PerspectiveCamera;
    const update=()=>{
      const {travel:t,x,y}=pose;
      const scale=Math.max(size.width/W,size.height/H);
      const w=size.width/scale,h=size.height/scale;
      const zoom=1.038+.19*t;
      const push=4.7*t;
      lens.position.set(push*360/focal+x*.10,-push*599/focal+y*.06,-push);
      lens.fov=2*Math.atan(H/(2*focal))*180/Math.PI;
      lens.setViewOffset(W,H,W/2-cx+((W-w)*.54-1150)/zoom+1150,
        H/2-cy+((H-h)*.55-575)/zoom+575,w/zoom,h/zoom);
      uniforms.angle.value=.065*t+.004*x;
      uniforms.travel.value=t;
      invalidate();
    };
    pose.redraw=update;
    update();
    return ()=>{pose.redraw=undefined};
  },[size,camera,gl,invalidate,uniforms,pose]);
  return <>
    <mesh geometry={land} onAfterRender={ready}>
      <meshBasicMaterial map={texture} toneMapped={false}/>
    </mesh>
    <mesh frustumCulled={false}>
      <sphereGeometry args={[1,192,112]}/>
      <shaderMaterial uniforms={uniforms} vertexShader={project} fragmentShader={surface} transparent depthWrite={false}/>
    </mesh>
  </>;
}

export function mount(host:HTMLElement,pose:Pose,photo:HTMLImageElement){
  const root=createRoot(host);
  const texture=new T.Texture(photo);
  texture.colorSpace=T.SRGBColorSpace;
  texture.needsUpdate=true;
  const ready=()=>{if(host.isConnected && !host.classList.contains('ready')) host.classList.add('ready')};
  root.render(<Canvas frameloop="demand" dpr={[1,1.25]} camera={{near:.1,far:200}}
    gl={{antialias:true,alpha:false}}>
    <Scene pose={pose} texture={texture} ready={ready}/>
  </Canvas>);
  return ()=>{root.unmount();texture.dispose();host.classList.remove('ready')};
}
