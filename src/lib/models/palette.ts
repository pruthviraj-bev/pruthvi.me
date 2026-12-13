import {applySurfaceDetail} from './surface-detail';
import {MeshPhysicalMaterial,MeshStandardMaterial,DoubleSide} from 'three';

// Shared miniature-material standard for the brain-story collection.
// Palette (owner-approved): charcoal #191A1C environment, cream #E8DFC9,
// muted blue #738A9B, vermilion #C9543B, off-white #F3EFE7.
// Existing keys keep their colours; new keys are additive so the ESP32 and
// narrative models keep working. Paints use a clearcoat physical material;
// metals are separated into brushed / polished / dark steel so nothing reads
// as chrome-plastic. See docs/MODEL_HANDOFF.md.
export function createMaterials(){const materials={
 cream:new MeshStandardMaterial({color:'#E8DFC9',roughness:.42,metalness:.04,side:DoubleSide}),
 paintCream:new MeshPhysicalMaterial({color:'#E8DFC9',roughness:.38,metalness:0,clearcoat:.55,clearcoatRoughness:.32,side:DoubleSide}),
 blue:new MeshStandardMaterial({color:'#738A9B',roughness:.36,metalness:.3}),
 red:new MeshStandardMaterial({color:'#C9543B',roughness:.36,metalness:.1}),
 paintRed:new MeshPhysicalMaterial({color:'#C9543B',roughness:.34,metalness:0,clearcoat:.5,clearcoatRoughness:.3}),
 rubber:new MeshStandardMaterial({color:'#232628',roughness:.92,metalness:0}),
 dark:new MeshStandardMaterial({color:'#30383C',roughness:.5,metalness:.35}),
 glass:new MeshStandardMaterial({color:'#1E323E',roughness:.1,metalness:.35,side:DoubleSide,envMapIntensity:1.5}),
 metal:new MeshStandardMaterial({color:'#C2C9CB',roughness:.34,metalness:.85}),
 brushedSteel:new MeshStandardMaterial({color:'#B4BBBE',roughness:.44,metalness:.9}),
 steelDark:new MeshStandardMaterial({color:'#6E777C',roughness:.5,metalness:.85}),
 chromeTrim:new MeshStandardMaterial({color:'#D9DFE1',roughness:.14,metalness:1}),
 copper:new MeshStandardMaterial({color:'#C39158',roughness:.34,metalness:.72}),
 brass:new MeshStandardMaterial({color:'#B08D4F',roughness:.38,metalness:.8}),
 pcb:new MeshStandardMaterial({color:'#496574',roughness:.65,metalness:.16}),
 lensCream:new MeshStandardMaterial({color:'#F3EFE7',roughness:.24,metalness:.05,emissive:'#6B5B3E',emissiveIntensity:.18}),
 amberLens:new MeshStandardMaterial({color:'#C97F3D',roughness:.3,metalness:.05,emissive:'#5A3410',emissiveIntensity:.15}),
};applySurfaceDetail(materials);return materials;}
export type Materials=ReturnType<typeof createMaterials>;
