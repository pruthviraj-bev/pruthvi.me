import * as T from 'three';
import type {Materials} from './palette';
import {rounded,outline} from './geometry';
import {slab,disc,cable,piece,batch} from './narrative';
import {phase} from '../brain/timeline';
/** Reference: gallary/1797157653979.jpg (owner's ESP32-S3 breadboard project).
 *  Artistic reconstruction at miniature scale. Contracts preserved for the
 *  cinematic assembly: group names/bases, assemble() windows, LCD centre
 *  (0,1.60,-.132) r=1.135 for screenQuad(), and the jumper draw-range growth. */
function canvasTex(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d')!;draw(x);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function createESP32Project(m:Materials,texture?:T.Texture){
 // The circular display is an internally animated canvas texture ("HI, LOL"
 // with a laughing face), redrawn deterministically from assemble(t) so the
 // whole story stays reversible. The optional legacy texture argument is
 // accepted for caller compatibility but no longer drives the screen;
 // setTexture() can still swap an external texture in if explicitly called.
 const screenCanvas=document.createElement('canvas');screenCanvas.width=512;screenCanvas.height=512;
 const sctx=screenCanvas.getContext('2d')!;
 const screenTex=new T.CanvasTexture(screenCanvas);screenTex.colorSpace=T.SRGBColorSpace;screenTex.anisotropy=4;
 let externalScreen=false;
 function drawDisplay(t:number){
  if(externalScreen)return;
  const power=phase(t,.86,.94);
  const c=sctx;
  c.fillStyle='#0C1219';c.fillRect(0,0,512,512);
  const grad=c.createRadialGradient(256,256,60,256,256,360);
  grad.addColorStop(0,'rgba(70,100,130,.35)');grad.addColorStop(1,'rgba(70,100,130,0)');
  c.fillStyle=grad;c.fillRect(0,0,512,512);
  if(power>0){
   const amp=(1-t)*16;
   c.save();c.globalAlpha=power;c.textAlign='center';c.textBaseline='middle';
   c.font='bold 116px Arial';
   c.fillStyle='#F3EFE7';c.fillText('HI,',256,168+Math.sin(t*20)*amp);
   c.fillStyle='#E0654A';c.fillText('LOL',256,292+Math.sin(t*20-1.1)*amp);
   // Laughing face: yellow disc, squeezed happy eyes, open smile, cheeks.
   const fy=412+Math.sin(t*20-2.2)*amp*.6;
   c.beginPath();c.arc(256,fy,52,0,Math.PI*2);c.fillStyle='#F2C94C';c.fill();
   c.strokeStyle='#7A5510';c.lineWidth=8;c.lineCap='round';
   for(const ex of [-20,20]){c.beginPath();c.arc(256+ex,fy-8,11,Math.PI*1.15,Math.PI*1.85);c.stroke();}
   c.beginPath();c.arc(256,fy+2,26,Math.PI*.15,Math.PI*.85);c.stroke();
   c.beginPath();c.arc(256,fy+14,15,Math.PI*.1,Math.PI*.9);c.closePath();c.fillStyle='#7A5510';c.fill();
   c.fillStyle='rgba(224,101,74,.5)';
   c.beginPath();c.arc(222,fy+12,9,0,Math.PI*2);c.fill();c.beginPath();c.arc(290,fy+12,9,0,Math.PI*2);c.fill();
   c.restore();
  }
  c.fillStyle='rgba(0,0,0,.10)';
  for(let y=0;y<512;y+=4)c.fillRect(0,y,512,1);
  screenTex.needsUpdate=true;
 }
 const root=new T.Group(),breadboard=new T.Group(),board=new T.Group(),lcd=new T.Group(),jumpers=new T.Group(),buttons=[new T.Group(),new T.Group()];root.name='esp32-s3-breadboard-project';root.add(breadboard,board,lcd,jumpers,...buttons);
 const yellow=new T.MeshStandardMaterial({color:'#D9B83C',roughness:.5});
 const white=new T.MeshStandardMaterial({color:'#F1EFE4',roughness:.52}),pcb=new T.MeshStandardMaterial({color:'#17191C',roughness:.42,metalness:.25});
 const lcdPcb=new T.MeshStandardMaterial({color:'#2A4F63',roughness:.48,metalness:.18});
 const blackMatte=new T.MeshStandardMaterial({color:'#1B1D1F',roughness:.62});
 const holeMat=new T.MeshStandardMaterial({color:'#15181B',roughness:.95});
 const tanCap=new T.MeshStandardMaterial({color:'#B49A6B',roughness:.6});
 const wireRed=new T.MeshStandardMaterial({color:'#C2543E',roughness:.45});
 const wireBlue=new T.MeshStandardMaterial({color:'#4A7CA5',roughness:.5});
 const wireDark=new T.MeshStandardMaterial({color:'#24272A',roughness:.55});
 const ledMaterial=new T.MeshStandardMaterial({color:'#C9543B',emissive:'#ff2010',emissiveIntensity:0,roughness:.32});
 // ---- Breadboard: moulded body, raised banks, centre channel, instanced sockets.
 slab(breadboard,white,[0,-.05,0],[6,.30,5.2],.12);
 for(const z of [-1.2,1.2])slab(breadboard,white,[0,.13,z],[5.80,.13,2.2],.05);
 for(const z of [-2.42,2.42])slab(breadboard,white,[0,.13,z],[5.8,.12,.24],.035);
 const channelMat=new T.MeshStandardMaterial({color:'#C9C5B8',roughness:.8});
 slab(breadboard,channelMat,[0,.102,0],[5.8,.015,.2],.006);
 for(const z of [-2.35,2.35])slab(breadboard,m.blue,[0,.196,z],[5.4,.008,.009],.002);
 for(const z of [-2.22,2.22])slab(breadboard,wireRed,[0,.196,z],[5.4,.008,.009],.002);
 for(const x of [-3.01,3.01])for(const z of [-1.2,1.2])slab(breadboard,white,[x,-.02,z],[.09,.18,.55],.03);
 const h=new T.Shape();h.moveTo(-.022,-.033);h.lineTo(.022,-.033);h.quadraticCurveTo(.030,-.033,.030,-.025);h.lineTo(.030,.025);h.quadraticCurveTo(.030,.033,.022,.033);h.lineTo(-.022,.033);h.quadraticCurveTo(-.030,.033,-.030,.025);h.lineTo(-.030,-.025);h.quadraticCurveTo(-.030,-.033,-.022,-.033);const holeGeo=new T.ShapeGeometry(h,2);holeGeo.rotateX(-Math.PI/2);const holes=new T.InstancedMesh(holeGeo,holeMat,44*18),dummy=new T.Object3D();let n=0;
 for(let row=0;row<18;row++)for(let col=0;col<44;col++){dummy.position.set(-2.72+col*.126,.203,-2.16+row*.254);dummy.updateMatrix();holes.setMatrixAt(n++,dummy.matrix)}holes.instanceMatrix.needsUpdate=true;holes.name='breadboard-sockets-792';breadboard.add(holes);
 // ---- ESP32-S3 board.
 board.position.set(-.25,.35,.95);slab(board,pcb,[0,0,0],[4.75,.11,1.64],.055);
 const silkTex=canvasTex(1024,352,c=>{
  c.fillStyle='rgba(205,212,218,.92)';c.font='20px Arial';c.textAlign='center';
  for(let i=0;i<24;i++){const px=112+i*35;c.fillText(String(i+1),px,34);c.fillText(String(24-i),px,330);}
  c.font='bold 22px Arial';c.textAlign='left';c.fillText('ESP32-S3',36,196);c.font='17px Arial';c.fillText('3V3  RST  GND',36,72);c.fillText('TX  RX  GND',880,72);
  c.strokeStyle='rgba(205,212,218,.55)';c.lineWidth=2;
  c.strokeRect(700,52,240,248);c.strokeRect(30,120,120,110);c.strokeRect(430,120,150,90);
  c.fillText('BOOT',438,262);c.fillText('RST',548,262);c.fillText('RGB',330,262);
 });
 const silkMat=new T.MeshStandardMaterial({map:silkTex,transparent:true,roughness:.6,metalness:0,polygonOffset:true,polygonOffsetFactor:-1});
 piece(board,new T.PlaneGeometry(4.7,1.6),silkMat,[0,.058,0],[-Math.PI/2,0,0]);
 const pins=new T.InstancedMesh(new T.BoxGeometry(.035,.34,.035),m.copper,48);n=0;
 for(const z of [-.72,.72])for(let i=0;i<24;i++){dummy.position.set(-2.20+i*.191,-.09,z);dummy.updateMatrix();pins.setMatrixAt(n++,dummy.matrix);slab(board,m.dark,[-2.20+i*.191,-.06,z],[.13,.15,.13],.016)}pins.instanceMatrix.needsUpdate=true;board.add(pins);
 // RF shield: base frame, brushed lid, laser-etched top (text + QR-style matrix).
 slab(board,m.steelDark,[.95,.085,0],[1.52,.06,1.37],.02);
 slab(board,m.brushedSteel,[.95,.20,0],[1.45,.24,1.30],.04);
 const etchTex=canvasTex(512,448,c=>{
  c.fillStyle='#B9BFC2';c.fillRect(0,0,512,448);c.fillStyle='rgba(255,255,255,.10)';
  for(let y=0;y<448;y+=3)c.fillRect(0,y,512,1);
  c.fillStyle='#454C4F';c.font='bold 44px Arial';c.fillText('ESP32-S3',28,64);c.font='30px Arial';c.fillText('N16R8',28,106);
  let seed=1234567;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
  c.fillStyle='#3A4043';const ox=300,oy=210,cell=15;
  for(let r=0;r<11;r++)for(let col=0;col<11;col++){if(rnd()>.52)c.fillRect(ox+col*cell,oy+r*cell,cell-1.5,cell-1.5);}
  c.fillRect(ox,oy,cell*3,cell*3);c.fillRect(ox+cell*8,oy,cell*3,cell*3);c.fillRect(ox,oy+cell*8,cell*3,cell*3);
  c.fillStyle='#B9BFC2';c.fillRect(ox+cell,oy+cell,cell,cell);c.fillRect(ox+cell*9,oy+cell,cell,cell);c.fillRect(ox+cell,oy+cell*9,cell,cell);
 });
 const etchMat=new T.MeshStandardMaterial({map:etchTex,roughness:.45,metalness:.65,polygonOffset:true,polygonOffsetFactor:-1});
 piece(board,new T.PlaneGeometry(1.38,1.22),etchMat,[.95,.323,0],[-Math.PI/2,0,0]);
 // Ceramic antenna keep-out with copper meander traces.
 slab(board,blackMatte,[1.89,.175,0],[.42,.24,1.30],.03);
 for(let i=0;i<5;i++)slab(board,m.copper,[1.89,.298,-.44+i*.22],[.30,.006,.035],.002);
 for(const z of [-.55,.55])slab(board,m.copper,[1.89,.298,z],[.34,.006,.03],.002);
 // USB-C connectors: shell, dark opening, centre tongue, contacts.
 for(const z of [-.43,.43]){
  slab(board,m.brushedSteel,[-2.45,.15,z],[.45,.25,.42],.05);
  slab(board,blackMatte,[-2.685,.15,z],[.03,.13,.30],.01);
  slab(board,m.cream,[-2.67,.15,z],[.07,.045,.20],.008);
  slab(board,m.copper,[-2.70,.165,z],[.02,.015,.05],.003);slab(board,m.copper,[-2.70,.135,z],[.02,.015,.05],.003);
 }
 // BOOT / RST tact switches, RGB LED package, status LED (emissive via assemble()).
 for(const x of [-1.45,-.95]){slab(board,m.steelDark,[x,.095,-.44],[.30,.08,.24],.02);disc(board,blackMatte,[x,.165,-.44],.068,.07,[0,0,0]);}
 slab(board,m.cream,[-1.62,.13,.26],[.30,.10,.30],.03);disc(board,m.lensCream,[-1.62,.185,.26],.085,.05,[0,0,0]);
 slab(board,ledMaterial,[-1.26,.10,-.02],[.17,.07,.17],.02);
 // Supporting components: crystal, QFN, tantalum caps, electrolytics, small passives.
 slab(board,m.brushedSteel,[-.68,.10,.10],[.36,.08,.28],.03);
 slab(board,blackMatte,[-.68,.095,-.30],[.42,.07,.42],.015);
 for(const [x,z]of [[-1.1,.28],[-.25,.32],[.1,-.32]])slab(board,tanCap,[x,.09,z],[.14,.07,.09],.015);
 for(const [x,z]of [[-.3,-.05],[.05,.18]]){disc(board,m.dark,[x,.13,z],.07,.16,[0,0,0]);disc(board,m.blue,[x,.215,z],.07,.012,[0,0,0]);}
 for(let i=0;i<11;i++){const x=-1.9+(i%6)*.4,z=.52-Math.floor(i/6)*.8;slab(board,i%3?m.brushedSteel:m.cream,[x,.085,z],[.10,.06,.055],.008)}
 // ---- Circular LCD module. Screen centre/radius/plane are contract-exact.
 lcd.position.set(-1.72,.24,-1.9);lcd.rotation.x=-.10;lcd.rotation.y=Math.PI;
 const profile:[number,number][]=[[-.72,-.18],[.72,-.18],[.74,.55],[1.05,.95]];
 for(let i=0;i<=12;i++){const a=Math.PI*i/12;profile.push([1.24*Math.cos(a),1.60+1.24*Math.sin(a)]);}
 profile.push([-1.05,.95],[-.74,.55]);
 piece(lcd,outline(profile,.08,.035),lcdPcb,[0,0,.08]);
 disc(lcd,blackMatte,[0,1.60,-.035],1.26,.16);
 piece(lcd,new T.TorusGeometry(1.255,.014,6,96),m.brushedSteel,[0,1.60,-.06]);
 piece(lcd,new T.TorusGeometry(1.20,.045,10,96),blackMatte,[0,1.60,-.115]);
 // Pin header along the module's lower edge: strip, brass pins, solder cups.
 slab(lcd,blackMatte,[0,-.04,.03],[1.30,.14,.18],.015);
 for(let i=0;i<8;i++){const x=-.63+i*.18;disc(lcd,m.brass,[x,-.24,.03],.024,.34,[0,0,0]);disc(lcd,m.brass,[x,-.04,-.065],.032,.02);}
 for(const x of [-.58,.58]){piece(lcd,new T.TorusGeometry(.055,.014,6,24),m.brushedSteel,[x,.18,.03]);disc(lcd,blackMatte,[x,.18,.035],.05,.02);}
 slab(lcd,m.dark,[0,.34,0],[.52,.18,.06],.01);slab(lcd,m.cream,[0,.30,-.035],[.44,.05,.02],.005);
 const pinLabelTex=canvasTex(512,84,c=>{c.clearRect(0,0,512,84);c.fillStyle='#E8DFC9';c.font='30px Arial';c.textAlign='center';c.fillText('RST  CS  DC  SDA  SCL  GND  VCC',256,54);});
 const pinLabelMat=new T.MeshStandardMaterial({map:pinLabelTex,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-1});
 piece(lcd,new T.PlaneGeometry(1.24,.20),pinLabelMat,[0,.16,.035],[0,Math.PI,0]);
 batch(board);batch(lcd); // screen added after batching so it stays independently addressable.
 const screenMaterial=new T.MeshStandardMaterial({map:screenTex,emissiveMap:screenTex,emissive:'#ffffff',emissiveIntensity:0,color:'#000000',roughness:.38,toneMapped:false});
 const screen=piece(lcd,new T.CircleGeometry(1.135,96),screenMaterial,[0,1.60,-.132],[0,Math.PI,0]);screen.name='circular-lcd';
 // ---- Breadboard tactile buttons: black housing, steel top plate, domed plunger.
 buttons.forEach((b,i)=>{b.position.set(.65+i*1.16,.30,-1.63);
  slab(b,blackMatte,[0,0,0],[.80,.13,.80],.04);slab(b,m.brushedSteel,[0,.085,0],[.74,.035,.74],.015);
  disc(b,blackMatte,[0,.17,0],.24,.16,[0,0,0]);
  const dome=piece(b,new T.SphereGeometry(.24,24,12),blackMatte,[0,.235,0]);dome.scale.set(1,.45,1);
  for(const x of [-.29,.29])for(const z of [-.29,.29])disc(b,m.brushedSteel,[x,.105,z],.035,.02,[0,0,0]);
  for(const z of [-.25,.25])for(const x of [-.42,.42])slab(b,m.brushedSteel,[x,-.045,z],[.16,.025,.09],.005);batch(b)});
 // ---- Dupont jumper wires: LCD pins (world x = -1.72 - localX) arcing into breadboard holes.
 const paths:[T.Material,number[][]][]=[
  [wireRed,[[-2.35,.16,-1.93],[-2.32,.42,-1.72],[-2.05,.55,-1.15],[-1.85,.45,-.45],[-1.72,.38,.10],[-1.70,.20,.23]]],
  [wireRed,[[-1.81,.16,-1.93],[-1.66,.50,-1.45],[-.9,.62,-.95],[.2,.58,-.55],[1.2,.42,-.5],[1.2,.20,-.5]]],
  [wireRed,[[2.2,.20,-1.7],[2.38,.48,-1.35],[2.32,.55,-.7],[1.6,.38,-.25],[1.2,.20,-.1]]],
  [wireBlue,[[-2.17,.16,-1.93],[-2.06,.45,-1.5],[-1.9,.5,-1.0],[-1.5,.42,-.35],[-1.15,.20,.1]]],
  [wireBlue,[[-1.99,.16,-1.93],[-1.86,.42,-1.4],[-1.2,.55,-.7],[-.4,.6,-.25],[.35,.42,.05],[.35,.20,.23]]],
  [yellow,[[1.25,.20,-1.5],[1.32,.5,-1.1],[1.28,.6,-.2],[1.24,.55,1.0],[1.2,.20,1.95]]],
  [wireDark,[[-1.45,.16,-1.93],[-1.32,.40,-1.5],[-.9,.5,-.95],[.35,.62,-.2],[.6,.42,.08],[.6,.20,.23]]]
 ];paths.forEach(([mat,p])=>cable(jumpers,mat,p,.035));
 batch(jumpers);batch(breadboard);
 function assemble(t:number){
  board.visible=t>.08;lcd.visible=t>.23;buttons.forEach((b,i)=>b.visible=t>.42+i*.05);
  breadboard.position.set(-5*(1-phase(t,0,.22)),-4.5*(1-phase(t,0,.22)),0);board.position.set(-.25-3.0*(1-phase(t,.12,.43)),.35+2.6*(1-phase(t,.12,.43)),.95);board.rotation.z=-.12*(1-phase(t,.12,.43));
  lcd.position.set(-1.72-4.2*(1-phase(t,.27,.60)),.24+2.2*(1-phase(t,.27,.60)),-1.9);lcd.rotation.x=-.10;lcd.rotation.y=Math.PI;
  buttons.forEach((b,i)=>{b.position.set((.65+i*1.16)-2.2*(1-phase(t,.44+i*.05,.66+i*.05)),.30+2.3*(1-phase(t,.44+i*.05,.66+i*.05)),-1.63)});
  const wiring=phase(t,.57,.83);jumpers.visible=wiring>0;for(const o of jumpers.children)if(o instanceof T.Mesh){const count=o.geometry.index?.count||o.geometry.attributes.position.count;o.geometry.setDrawRange(0,Math.floor(count*wiring/3)*3)}
  const power=phase(t,.86,.94);ledMaterial.emissiveIntensity=phase(t,.80,.85)*2.0;screenMaterial.color.setScalar(.22*power);screenMaterial.emissiveIntensity=.78*power;
  drawDisplay(t);
 }
 function setTexture(t:T.Texture){if(screenMaterial.map===t)return;externalScreen=true;screenMaterial.map=t;screenMaterial.emissiveMap=t;screenMaterial.needsUpdate=true}
 function screenQuad(camera:T.Camera){root.updateMatrixWorld(true);lcd.updateMatrixWorld(true);return [[1.135,1.60+1.135,-.132],[-1.135,1.60+1.135,-.132],[-1.135,1.60-1.135,-.132],[1.135,1.60-1.135,-.132]].map(v=>lcd.localToWorld(new T.Vector3(...v as [number,number,number])).project(camera).toArray())}
 function dispose(){root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();if(o instanceof T.Mesh)o.geometry.dispose()});[yellow,white,pcb,lcdPcb,blackMatte,holeMat,tanCap,channelMat,wireRed,wireBlue,wireDark,ledMaterial,screenMaterial,silkMat,etchMat,pinLabelMat].forEach(v=>v.dispose());silkTex.dispose();etchTex.dispose();pinLabelTex.dispose();screenTex.dispose()}
 assemble(0);return {root,breadboard,board,lcd,buttons,jumpers,screen,screenMaterial,assemble,setTexture,screenQuad,dispose};
}
