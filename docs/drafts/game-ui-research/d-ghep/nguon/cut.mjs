// cut a portrait cell out of its flat background (flood fill from the border + soft edge + colour un-mixing), in headless Edge's canvas. No pixel of the drawing itself is redrawn.
import { spawn } from 'node:child_process'; import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const OUT=process.argv[2]; mkdirSync(OUT,{recursive:true}); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const P='D:/Test/nghe-noi-am-source/public/portraits/';
const JOBS=[['cafe',0,'emma'],['cafe',1,'emma-happy'],['cafe',7,'emma-think'],['cafe',2,'emma-sad'],['park',0,'lily',{ring:4,hi:95}],['park',1,'lily-happy',{ring:4,hi:95}],['park',7,'lily-think',{ring:4,hi:95}],['cinema',0,'zoe'],['cinema',1,'zoe-happy'],['pete',0,'pete',{pocket:0}],['pete',1,'pete-happy',{pocket:0}],['square',0,'leo',{pocket:0}]];
const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync); const profile=mkdtempSync(join(tmpdir(),'nna-cut-')); const port=9971;
const proc=spawn(exe,['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'--no-first-run','about:blank'],{stdio:'ignore'});
try{ let u;for(let i=0;i<100&&!u;i++){try{u=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')?.webSocketDebuggerUrl}catch{}if(!u)await sleep(150)}
 const ws=new WebSocket(u);await new Promise(r=>ws.onopen=r);let n=0;const w=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);w.get(m.id)?.(m)};
 const run=async x=>{const m=await new Promise(a=>{const id=++n;w.set(id,a);ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:x,awaitPromise:true,returnByValue:true}}))});if(m.result?.exceptionDetails)throw new Error(JSON.stringify(m.result.exceptionDetails).slice(0,500));return m.result.result.value};
 for(const [sheet,cell,name,o2={}] of JOBS){ const b=readFileSync(P+sheet+'.webp').toString('base64');
  const r=await run(`(async()=>{const im=new Image();im.src='data:image/webp;base64,${b}';await im.decode();const S=im.width/3;const cx=${cell}%3*S,cy=Math.floor(${cell}/3)*S;const c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.drawImage(im,cx,cy,S,S,0,0,S,S);const I=x.getImageData(0,0,S,S),d=I.data,N=S*S;
   // background colour per side column (the ground is nearly flat): median of the top/left/right border
   const px=[];for(let i=4;i<S-4;i+=3){px.push([i,3],[3,i*0.6|0],[S-4,i*0.5|0])}const med=k=>{const a=px.map(([X,Y])=>d[(Y*S+X)*4+k]).sort((p,q)=>p-q);return a[a.length>>1]};const bg=[med(0),med(1),med(2)];
   const dist=i=>Math.hypot(d[i*4]-bg[0],d[i*4+1]-bg[1],d[i*4+2]-bg[2]);
   const LO=15,HI=${o2.hi??52};const st=new Uint8Array(N);const q=[];for(let i=0;i<S;i++){for(const j of [i,i*S,i*S+S-1]){if(dist(j)<LO&&!st[j]){st[j]=1;q.push(j)}}}
   while(q.length){const j=q.pop(),X=j%S,Y=j/S|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const U=X+a,V=Y+b;if(U<0||V<0||U>=S||V>=S)continue;const k=V*S+U;if(!st[k]&&dist(k)<LO){st[k]=1;q.push(k)}}}
   // enclosed pockets of pure ground (between strands): big enough and very close to the ground colour
   const seen=new Uint8Array(N);for(let i=0;i<N;i++)if(!st[i]&&!seen[i]&&dist(i)<8){const g=[i];seen[i]=1;for(let h=0;h<g.length;h++){const j=g[h],X=j%S;for(const k of [j+1,j-1,j+S,j-S]){if(k<0||k>=N||seen[k]||st[k]||Math.abs(k%S-X)>1||dist(k)>=8)continue;seen[k]=1;g.push(k)}}if(${o2.pocket??1}&&g.length>28)for(const j of g)st[j]=1}
   // soft edge: within 2 px of the ground, alpha from the distance, colour un-mixed
   const A=new Float32Array(N).fill(1);for(let i=0;i<N;i++)if(st[i])A[i]=0;let ring=new Uint8Array(st);for(let r=0;r<${o2.ring??2};r++){const nx=new Uint8Array(ring);for(let i=0;i<N;i++)if(!ring[i]){const X=i%S;if((X&&ring[i-1])||(X<S-1&&ring[i+1])||(i>=S&&ring[i-S])||(i<N-S&&ring[i+S])){nx[i]=1;const a=Math.min(1,Math.max(0,(dist(i)-6)/(HI-6)));A[i]=Math.min(A[i],r?Math.max(a,${o2.ring?.2:.55}):a)}}ring=nx}
   for(let i=0;i<N;i++){const a=A[i];if(a>0&&a<1)for(let k=0;k<3;k++)d[i*4+k]=Math.max(0,Math.min(255,(d[i*4+k]-(1-a)*bg[k])/a));d[i*4+3]=a*255}
   x.putImageData(I,0,0);let l=S,r2=0;for(let Y=S-3;Y<S;Y++)for(let X=0;X<S;X++)if(A[Y*S+X]>.5){l=Math.min(l,X);r2=Math.max(r2,X)}
   return JSON.stringify({S,bg,foot:[l,r2],url:c.toDataURL('image/webp',.95)})})()`); const o=JSON.parse(r); writeFileSync(join(OUT,name+'.webp'),Buffer.from(o.url.split(',')[1],'base64')); console.log(name,o.S,o.bg.join(','),'foot',o.foot.join('-')); }
 ws.close();
}finally{proc.kill();await sleep(500);try{rmSync(profile,{recursive:true,force:true})}catch{}}
