// Generates favicon PNG/ICO files from the Sharifi Attar BrandMark shapes
// (gold mark on dark emerald) using only Node built-ins. Runs before vite build.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
mkdirSync('public', { recursive: true });
const cubic=(p0,p1,p2,p3,n=48)=>{const pts=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;pts.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]);}return pts;};
const inner=[...cubic([100,49],[100,49],[144,97],[144,129]),...cubic([144,129],[144,153],[124.5,169.5],[100,169.5]),...cubic([100,169.5],[75.5,169.5],[56,153],[56,129]),...cubic([56,129],[56,97],[100,49],[100,49])];
const outer=[...cubic([100,31],[83,51],[51,67],[40,102]),...cubic([40,102],[35,119],[35,138],[35,172]),[165,172],...cubic([165,172],[165,138],[165,119],[160,102]),...cubic([160,102],[149,67],[117,51],[100,31])];
const star=[[100,8],[105,20],[118,20],[107,28],[111,41],[100,33],[89,41],[93,28],[82,20],[95,20]];
const sCurve=[];for(let i=0;i<=60;i++){const t=i/60;sCurve.push([100+24*Math.sin(t*Math.PI*2-Math.PI/2)*-1,78+t*62]);}
const inPoly=(x,y,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
const distSeg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;let t=((x-a[0])*dx+(y-a[1])*dy)/L;t=Math.max(0,Math.min(1,t));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);};
const nearLine=(x,y,pts,w)=>{for(let i=0;i<pts.length-1;i++)if(distSeg(x,y,pts[i],pts[i+1])<w)return true;return false;};
const stops=[[0,[140,90,18]],[0.38,[201,151,63]],[0.62,[238,211,140]],[1,[154,106,31]]];
const gold=(x,y)=>{let t=Math.max(0,Math.min(1,(x*0.64+y)/290));for(let i=1;i<stops.length;i++)if(t<=stops[i][0]){const[a,ca]=stops[i-1],[b,cb]=stops[i],f=(t-a)/(b-a);return ca.map((v,k)=>Math.round(v+(cb[k]-v)*f));}return stops.at(-1)[1];};
function render(size){const SS=size>=256?2:4,raw=Buffer.alloc((size*4+1)*size);for(let py=0;py<size;py++){raw[py*(size*4+1)]=0;for(let px=0;px<size;px++){let r=0,g=0,b=0;for(let sy=0;sy<SS;sy++)for(let sx=0;sx<SS;sx++){const fx=(px+(sx+0.5)/SS)/size,fy=(py+(sy+0.5)/SS)/size;const x=(fx-0.08)/0.84*200,y=(fy-0.08)/0.84*200-7;let col=[4,26,17];if(inPoly(x,y,star)||inPoly(x,y,inner)||nearLine(x,y,outer,3.2))col=gold(x,y);if(inPoly(x,y,inner)&&nearLine(x,y,sCurve,6.5))col=[4,26,17];r+=col[0];g+=col[1];b+=col[2];}const o=py*(size*4+1)+1+px*4,n=SS*SS;raw[o]=r/n;raw[o+1]=g/n;raw[o+2]=b/n;raw[o+3]=255;}}return raw;}
const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
const crc=(buf)=>{let c=0xffffffff;for(const byte of buf)c=crcTable[(c^byte)&255]^(c>>>8);return(c^0xffffffff)>>>0;};
const chunk=(type,data)=>{const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const body=Buffer.concat([Buffer.from(type),data]);const sum=Buffer.alloc(4);sum.writeUInt32BE(crc(body));return Buffer.concat([len,body,sum]);};
function png(size){const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(render(size),{level:9})),chunk('IEND',Buffer.alloc(0))]);}
const files={'favicon-16x16.png':16,'favicon-32x32.png':32,'apple-touch-icon.png':180,'android-chrome-192x192.png':192,'android-chrome-512x512.png':512};
const pngs={};for(const[name,size]of Object.entries(files)){pngs[size]=png(size);writeFileSync('public/'+name,pngs[size]);}
const icoParts=[16,32].map((s)=>pngs[s]);const head=Buffer.alloc(6+16*icoParts.length);head.writeUInt16LE(0,0);head.writeUInt16LE(1,2);head.writeUInt16LE(icoParts.length,4);let offset=head.length;icoParts.forEach((data,i)=>{const s=[16,32][i],o=6+i*16;head[o]=s;head[o+1]=s;head.writeUInt16LE(1,o+4);head.writeUInt16LE(32,o+6);head.writeUInt32LE(data.length,o+8);head.writeUInt32LE(offset,o+12);offset+=data.length;});
writeFileSync('public/favicon.ico',Buffer.concat([head,...icoParts]));
console.log('Generated favicon.ico and PNG icons in public/');
