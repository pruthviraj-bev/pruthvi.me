/** CSS projective transform mapping a square video to four projected LCD corners. */
export function screenTransform(points:number[][],side=256){
 const source=[[0,0],[side,0],[side,side],[0,side]],a:number[][]=[];
 source.forEach(([x,y],i)=>{const [u,v]=points[i];a.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])});
 for(let i=0;i<8;i++){let pivot=i;for(let j=i+1;j<8;j++)if(Math.abs(a[j][i])>Math.abs(a[pivot][i]))pivot=j;[a[i],a[pivot]]=[a[pivot],a[i]];const n=a[i][i];if(Math.abs(n)<1e-9)return '';for(let k=i;k<9;k++)a[i][k]/=n;for(let j=0;j<8;j++)if(j!==i){const f=a[j][i];for(let k=i;k<9;k++)a[j][k]-=f*a[i][k]}}
 const h=a.map(v=>v[8]);return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
}
