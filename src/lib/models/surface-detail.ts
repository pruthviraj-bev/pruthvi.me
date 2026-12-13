import {DataTexture,RepeatWrapping,LinearMipmapLinearFilter,LinearFilter,RGBAFormat,MeshStandardMaterial} from 'three';

// Original deterministic micro-surfaces. Small shared tiles, no image requests.
// Keep height changes below the miniature's bevels and manufactured details.
function tile(brushed=false){
 const size=128,data=new Uint8Array(size*size*4);let seed=417;
 const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const rows=Array.from({length:size},()=>random());
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const noise=brushed?rows[y]*.82+random()*.18:random();const v=Math.round(170+noise*85),i=(y*size+x)*4;
  data[i]=v;data[i+1]=v;data[i+2]=v;data[i+3]=255;
 }
 const texture=new DataTexture(data,size,size,RGBAFormat);texture.wrapS=texture.wrapT=RepeatWrapping;texture.repeat.set(brushed?3:7,brushed?7:7);texture.magFilter=LinearFilter;texture.minFilter=LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;
 return texture;
}
export function applySurfaceDetail(materials:Record<string,MeshStandardMaterial>){
 const grain=tile(),brush=tile(true);let remaining=Object.keys(materials).length;
 for(const [name,material] of Object.entries(materials)){
  const metal=['metal','brushedSteel','steelDark','copper','brass'].includes(name);
  const painted=['paintCream','paintRed'].includes(name);
  const plastic=['cream','blue','red','dark','pcb','rubber'].includes(name);
  if(metal||painted||plastic){material.bumpMap=metal?brush:grain;material.bumpScale=metal?.0025:name==='rubber'?.007:painted?.0012:.002;}
  // Retain polished trim and optical surfaces; material colour stays untouched.
  material.addEventListener('dispose',()=>{if(--remaining===0){grain.dispose();brush.dispose()}});
 }
 return materials;
}
