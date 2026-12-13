/** Absolute scroll sampling. No integration, timers or playback state. */
export const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export const phase=(p:number,a:number,b:number)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};
export function track(p:number,keys:number[][]){
 if(p<=keys[0][0])return keys[0].slice(1);
 for(let i=1;i<keys.length;i++)if(p<=keys[i][0]){const t=phase(p,keys[i-1][0],keys[i][0]);return keys[i].slice(1).map((v,j)=>keys[i-1][j+1]+(v-keys[i-1][j+1])*t)}
 return keys.at(-1)!.slice(1);
}
export const cameraKeys=[ [0,-7.5,4.5,10.5],[.4,-7.5,4.5,10.5],[.55,-6.5,4.2,8.7],[.70,-6.5,6.2,9.5],[.81,-5.7,5.1,9],[.87,-9,4,1.2],[.93,-5,3,-6.4],[1,-5.5,3.2,-6.5] ];
export const targetKeys=[[0,0,1.3,0],[.55,0,1.3,0],[.72,.1,1.55,0],[.82,1,1.8,.8],[.93,.6,1.7,0],[1,.6,1.7,0]];
export const partWindows:Record<string,[number,number,number,number,number]>={
 shell:[.55,.69,.10,2.05,-.15],
 battery:[.61,.76,-.40,.62,-.1],receiver:[.64,.79,.52,.8,-.28],
 'motor-mount':[.67,.81,.16,.20,.1], 'connecting-wires':[.66,.81,0,.17,-.1],
 'wheel-front-left':[.59,.74,-.22,.1,-.55],'wheel-front-right':[.60,.75,-.22,.1,.55],
 'wheel-rear-left':[.63,.78,.25,.1,-.55],'wheel-rear-right':[.64,.79,.25,.1,.55],
 'axle-front':[.62,.77,-.15,-.08,0],'axle-rear':[.65,.80,.15,-.08,0],
 bumpers:[.64,.79,-.15,-.09,0],motor:[.70,.84,.5,.75,1.0],
};
