// Wǎngǎng / after the rain. All scenery, surface maps, signage and sky are synthesized locally.
import * as T from 'three/webgpu';
import {at,vec,clamp,mod,LEN,kappa,mapPts,TAU} from './race.js';
export let seed=37;
export const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function painted(w,h,draw,repeat=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=1;return t;
}
const colors=new Map();
const col=c=>{if(!colors.has(c))colors.set(c,new T.Color(c).toArray());return colors.get(c)};
export class Batch{
 constructor(){this.p=[];this.c=[];this.uv=[];this.index=[]}
 quad(a,b,c,d,tint,uv=[0,0,1,1],shade=null){
  const n=this.p.length/3;
  this.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,d.x,d.y,d.z);
  this.index.push(n,n+1,n+2,n,n+2,n+3);
  const ca=col(tint),cb=shade===null?ca:col(shade);
  this.c.push(...ca,...ca,...cb,...cb);this.uv.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);
 }
 box(p,x,y,z,tint,r=0){
  let a=vec(Math.cos(r)*x/2,0,-Math.sin(r)*x/2),b=vec(Math.sin(r)*z/2,0,Math.cos(r)*z/2);
  let low=p.clone().add(vec(0,-y/2,0)),u=vec(0,y,0);
  let bottom=[low.clone().sub(a).sub(b),low.clone().add(a).sub(b),low.clone().add(a).add(b),low.clone().sub(a).add(b)];
  let top=bottom.map(v=>v.clone().add(u));
  for(let i=0;i<4;i++){let j=(i+1)%4;this.quad(bottom[j],bottom[i],top[i],top[j],tint)}
  this.quad(...top,tint);this.quad(...bottom,tint);
 }
 rod(a,b,w,c){
  let d=b.clone().sub(a).normalize(), u=d.clone().cross(Math.abs(d.y)>.94?vec(1,0,0):vec(0,1,0)).normalize().multiplyScalar(w/2),v=d.clone().cross(u);
  let last;for(let i=0;i<=4;i++){
   let off=u.clone().multiplyScalar(i===1||i===2?1:-1).addScaledVector(v,i===2||i===3?1:-1);
   if(i)this.quad(a.clone().add(last),a.clone().add(off),b.clone().add(off),b.clone().add(last),c);last=off;
  }
 }
 bake(parent,options={}){
  if(!this.p.length)return;
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.index);g.computeVertexNormals();g.computeBoundingSphere();
  let mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...options}));parent.add(mesh);return mesh
 }
}
export const discTexture=(color)=>painted(128,128,(g,w,h)=>{let m=g.createRadialGradient(64,64,0,64,64,64);m.addColorStop(0,color);m.addColorStop(.42,color+'76');m.addColorStop(1,color+'00');g.fillStyle=m;g.fillRect(0,0,w,h)});
function dusk(){
 return painted(2048,1024,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(const [p,c] of [[0,'#0a102d'],[.25,'#151945'],[.365,'#34376c'],[.436,'#875080'],[.477,'#fd8575'],[.499,'#ffc381'],[.56,'#35345e'],[1,'#11142e']])grad.addColorStop(p,c);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let i=0;i<2200;i++){let x=w*rnd(),y=h*(.21+rnd()*.22);g.fillStyle='rgba(249,242,255,'+rnd()*.74+')';g.fillRect(x,y,rnd()*1.8,rnd()*1.8)}
  // Sky globe uses -X at u=0 and faces -Z at u=.75.
  const sx=w*.759,sy=h*.455;
  let bloom=g.createRadialGradient(sx,sy,15,sx,sy,370);bloom.addColorStop(0,'#ffce89ff');bloom.addColorStop(.23,'#ff906682');bloom.addColorStop(1,'#ff552000');g.fillStyle=bloom;g.fillRect(0,0,w,h);
  g.save();g.beginPath();g.arc(sx,sy,27,0,TAU);g.clip();let sun=g.createLinearGradient(0,sy-39,0,sy+39);sun.addColorStop(0,'#ffffdb');sun.addColorStop(1,'#ffb47a');g.fillStyle=sun;g.fillRect(sx-40,sy-40,80,80);g.restore();
  for(let i=0;i<240;i++){let x=w*rnd(),y=h*(.393+.112*rnd()),size=4+100*rnd();g.fillStyle=i%3?'#ffb67f17':'#43356618';g.beginPath();g.ellipse(x,y,size,1+3*rnd(),-.025,0,TAU);g.fill()}
  for(let l=0;l<3;l++){g.fillStyle=['#c76d83','#895781','#504575'][l];g.beginPath();g.moveTo(0,h);
   for(let x=0;x<=w;x+=3){let v=x/w*TAU;g.lineTo(x,h*.495+7*l+(17-l*4)*Math.sin(v*9+l)+9*Math.sin(v*21+l)+4*Math.cos(v*62+l)+3*rnd())}
   g.lineTo(w,h);g.fill()}
 });
}
function windows(style){
 return painted(256,512,(g,w,h)=>{
  const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,['#293458','#312953','#343f62','#232f55'][style]);grd.addColorStop(.62,'#191e39');grd.addColorStop(1,'#101425');
  g.fillStyle=grd;g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=16){
   g.fillStyle='#090e2077';g.fillRect(0,y,w,3);const lit=rnd();
   for(let x=1;x<w;x+=16){g.fillStyle=rnd()<.42*lit?['#76e4ff','#ffd19d','#b4a2ff','#70b3ff'][style]:'#465275';g.globalAlpha=.17+.70*rnd();g.fillRect(x,y+4,style===1?13:11,5+style);g.globalAlpha=1;}
   if(style===3&&y%80===0){g.fillStyle='#26c3da';g.fillRect(0,y+3,w,2)}
  }
 },true)
}
function pavement(){return painted(1024,1024,(g,w,h)=>{
 let img=g.createImageData(w,h),d=img.data;
 for(let x=0;x<w;x++){let streak=5*Math.sin(x*.0325)+2*Math.cos(x*.213)+rnd()*5;
  for(let y=0;y<h;y++){let off=(x+y*w)*4,v=streak+rnd()*19+5*Math.sin(x*.31+y*.022)+4*Math.sin(y*.074+x*.083);
   let wax=.35+.65*Math.sin(y*.0054+x*.0012)**2,edge=65*Math.exp(-((Math.min(x,w-x))*.019))*wax;
   let gold=(Math.abs(x-w*.52)<w*.19)?(rnd()**3)*(1-Math.abs(x-w*.52)/(w*.19))*40:0;
   d[off]=21+v+(x<w/2?.28:1.4)*edge+gold;d[off+1]=25+v+(x<w/2?1.2:.28)*edge+gold*.7;d[off+2]=42+v+edge*1.18+gold*.36;d[off+3]=255;
  }}
 g.putImageData(img,0,0);
 for(let i=0;i<7800;i++){g.fillStyle=rnd()>.6?'#05081520':'#8191c624';g.fillRect(rnd()*w,rnd()*h,rnd()*9,1)}
 for(let x of [118,366,658,906])for(let n of [-36,36]){let u=x+n;let a=g.createLinearGradient(u-29,0,u+29,0);a.addColorStop(0,'#03071600');a.addColorStop(.45,'#03071637');a.addColorStop(1,'#03071600');g.fillStyle=a;g.fillRect(u-29,0,58,h)}
 // Paint the road, dashes, kerbs and reflected street lights on ONE surface.
 // Screen-scale changes and long views cannot make the markings fight the road for depth.
 const px=x=>(x+8.12)*w/16.24, paint=(a,b,y,height,c)=>{g.fillStyle=c;g.fillRect(px(a),y,px(b)-px(a),height)};
 for(let side of [-1,1]){
  for(let y of [0,h]){
   g.save();g.translate(px(side*5.4),y);g.scale(1,1.56);
   let falloff=g.createRadialGradient(0,0,0,0,0,155);
   falloff.addColorStop(0,'#ffc6a84b');falloff.addColorStop(.30,'#faab882a');falloff.addColorStop(1,'#faab8800');
   g.fillStyle=falloff;g.fillRect(-158,-158,316,316);g.restore();
  }
  paint(side*7.3,side*7.46,0,h,'#d6d5de');
  for(let i=0;i<12;i++)paint(side*7.48,side*7.91,i*h/12,h/12+.6,i%2?'#3a4661':side<0?'#4df0ff':'#ff436d');
 }
 for(let x of [-3.75,0,3.75])for(let i=0;i<4;i++)paint(x-.066,x+.066,h*(i+.5)/4,h/12,'#e4dcdb');
 for(let y=0;y<h;y+=h/3)paint(-7.3,7.3,y,2,'#05112666');
 },true)}
const white=0xffffff,dark=0x10192f,cool=0x4df0ff,pink=0xff436d,amber=0xff8847;
const roadAt=(s,x,h)=>at(s,x,h).p;
function signTex(label,sub,color){
 return painted(1024,160,(g,w,h)=>{
  g.fillStyle='#0c1327';g.fillRect(0,0,w,h);g.fillStyle=color;g.fillRect(0,0,w,6);g.fillRect(0,h-6,w,6);
  g.fillStyle=color;for(let i=0;i<4;i++){g.beginPath();g.moveTo(26+32*i,35);g.lineTo(49+32*i,35);g.lineTo(77+32*i,80);g.lineTo(49+32*i,125);g.lineTo(26+32*i,125);g.lineTo(54+32*i,80);g.fill()}
  g.save();g.translate(206,111);g.transform(1,0,-.16,1,0,0);g.fillStyle='white';g.font='900 87px Arial,sans-serif';g.fillText(label,0,0,580);g.restore();
  g.textAlign='right';g.fillStyle=color;g.font='bold 39px sans-serif';g.fillText(sub,990,95,182);
 });
}
export function world(scene){
 const skyMap=dusk();
 const sky=new T.Mesh(new T.SphereGeometry(1250,72,40),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-99;scene.add(sky);
 scene.fog=new T.FogExp2(0x755d89,.00252);
 let sea=painted(256,256,(g,w,h)=>{
  g.fillStyle='#172c49';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=i%4?'#508bba43':'#dc6e7742';g.fillRect(w*rnd(),h*rnd(),rnd()*18,1)}
 },true);sea.repeat.set(80,80);
 let water=new T.Mesh(new T.PlaneGeometry(2700,2700),new T.MeshBasicMaterial({map:sea}));water.rotation.x=-Math.PI/2;water.position.y=-4;scene.add(water);
 const road=new Batch(),rail=new Batch(),glow=new Batch(),facades=[0,1,2,3].map(()=>new Batch()),lighting=new Batch(),deco=new Batch();
 const stripe=(s,t,x,z,h,c,B=rail)=>B.quad(roadAt(s,x,h),roadAt(s,z,h),roadAt(t,z,h),roadAt(t,x,h),c);
 const n=Math.round(LEN/38.4)*12,ds=LEN/n;
 for(let i=0;i<n;i++){
  let s=i*ds,t=s+ds,c=at(s),nxt=at(t);
  road.quad(roadAt(s,-8.12,0),roadAt(s,8.12,0),roadAt(t,8.12,0),roadAt(t,-8.12,0),white,[0,(i%12)/12,1,(i%12+1)/12]);
  for(let side of [-1,1]){
   let u=side*7.9,clr=side<0?cool:pink;
   let wall=(a,b,h,h2,c,B=rail)=>B.quad(roadAt(s,a,h),roadAt(t,a,h),roadAt(t,b,h2),roadAt(s,b,h2),c);
   // Continuous face; light stripe replaces the rail skin, not a coplanar overlay.
   wall(u,u+.26*side,.012,.57,i%2?0x202a42:0x263048);
   wall(u+.26*side,u+.32*side,.57,.69,clr);
   wall(u+.32*side,u+.57*side,.69,.69,0x8c98b3);
   wall(u+.57*side,u+.57*side,.69,-1.24,0x151a34);
   if(i%7===0){rail.rod(roadAt(s,side*6.85,-1),roadAt(s,side*6.85,-4.3),1.06,0x14182b)}
   if(i%12===0){
     let a=roadAt(s,side*8.64,.08),b=roadAt(s,side*8.72,6.4),e=roadAt(s,side*6.3,7.2);
     rail.rod(a,b,.105,0x344463);rail.rod(b,e,.106,0x253047);rail.rod(e,roadAt(s,side*5.34,7.2),.135,0xffedce);
     let lamp=e.clone().addScaledVector(c.right,-side*.5);let v=vec(0,1.24,0),w=c.right.clone().multiplyScalar(1.3);
     glow.quad(lamp.clone().sub(w).sub(v),lamp.clone().add(w).sub(v),lamp.clone().add(w).add(v),lamp.clone().sub(w).add(v),0xffc5ad);
   }
  }
  const k=kappa(s+7); if(Math.abs(k)>.007&&i%2===0){
   let side=Math.sign(k),m=roadAt(s,side*8.18,1.31);
   rail.box(m, .12,1.14,1.56,0x121424,c.r);
   let add=(dx,dy)=>m.clone().addScaledVector(c.dir,dx).addScaledVector(c.right,-.171*side).add(vec(0,dy,0));
   rail.rod(add(.48,.44),add(-.10,0),.14,amber);rail.rod(add(-.10,0),add(.48,-.44),.14,amber);
  }
 }
 for(let x=-10;x<10;x++)for(let i=0;i<2;i++)stripe(-.7+.7*i,-.7+.7*(i+1),x*.72,(x+1)*.72,.065,(x+i)%2?0xf2e9d0:0x151c2f);
 for(let i=0;i<=5;i++){
  let pos=i*9,x=i%2?2.15:-2.15;stripe(pos-2.9,pos-2.70,x-1.34,x+1.34,.062,0xe5decb);for(let p of [-1,1])stripe(pos-2.70,pos-1.9,x+p*1.34,x+p*1.21,.068,0xe5decb);
 }
 const signs=[['SPEED LEGEND','極速傳說','#ff7044'],['HARBOUR','暮港大道','#61f5fe'],['AURORA','曙光區','#f79dd9'],['NOVA BAY','霓灣碼頭','#ffc171']];
 const signage=signs.map(([a,b,c])=>[new Batch(),signTex(a,b,c)]);
 for(const [s,i] of [[0,0],[54,0],[261,1],[LEN/3,2],[1130,2],[LEN*2/3,3],[1940,1]]){
  const c=at(s);for(let side of [-1,1]){let x=8.65*side;rail.rod(roadAt(s,x,-.7),roadAt(s,x,7.6),.44,0x242e49);rail.rod(roadAt(s,x*.97,.9),roadAt(s,x*.97,7.58),.078,cool)}
  rail.box(roadAt(s,0,6.53),17.7,2.35,.36,dark,c.r);rail.box(roadAt(s,0,5.305),17.6,.1,.5,i===0?amber:cool,c.r);
  const a=signage[i][0];// Mount text in the rigid local frame of each sign (a curve offset would cut through it).
  let atd=(x,h)=>c.p.clone().addScaledVector(c.right,x).add(vec(.26*Math.sin(c.r),h,.26*Math.cos(c.r)));a.quad(atd(-7,5.48),atd(7,5.48),atd(7,7.59),atd(-7,7.59),white);
 }
 function block(x,z,w,d,h,type,ry=0){
  const floor=-3.8,col1=[0x71eaff,0xffbb79,0xf172d1,0xff577c][type],f=facades[type],a=vec(Math.cos(ry),0,-Math.sin(ry)),b=vec(Math.sin(ry),0,Math.cos(ry));
  const edge=(i,j,y)=>vec(x,y,z).addScaledVector(a,i*w/2).addScaledVector(b,j*d/2);
  let bottom=[edge(-1,-1,floor),edge(1,-1,floor),edge(1,1,floor),edge(-1,1,floor)],top=bottom.map(v=>vec(v.x,h,v.z));
  for(let i=0;i<4;i++){let j=(i+1)%4;f.quad(bottom[i],bottom[j],top[j],top[i],[0x818caf,0xfffffe,0xa7acd0,0xeeefff][i],[0,0,(i%2?d:w)/38,h/113]);
   if((type===0||type===2)&&h>38&&i%2===0)deco.rod(top[i],bottom[i],.29,col1);
   if(i%2===0||type===1)deco.rod(top[i],top[j],h>60?.58:.23,col1)}
  deco.quad(...top,0x3b415d);
  if(h>55){deco.box(vec(x,h+2,z),w*.56,4,d*.5,0x292944,ry);deco.rod(vec(x,h+1,z),vec(x,h+14,z),.35,0x474869);deco.box(vec(x,h+14,z),.72,.72,.72,0xff5553)}
 }
 const buildings=[];
 for(let row=-15;row<=15;row++)for(let i=-16;i<=16;i++){
  let x=i*31+rnd()*8,z=row*31+rnd()*9;
  if(rnd()<.21||x< -360||(z< -197&&x<160)||(x< -165&&z<100&&z> -60)||Math.hypot(x+35,z+33)<55)continue;
  let r=mapPts.reduce((m,p)=>Math.min(m,Math.hypot(x-p.x,z-p.z)),900);
  if(r<34)continue;let h=8+rnd()**1.7*(r>110?100:r>50?62:38);
  let type=Math.floor(rnd()*4);block(x,z,14+rnd()*11,12+rnd()*12,h,type,rnd()*.22);buildings.push([x,z,h]);
 }
 // Paired cable-stayed pylons at the open-water crossing.
 for(let [s,h] of [[385,39],[502,49],[620,39]]){
  for(let side of [-1,1]){
   let x=9.94*side,p=roadAt(s,x,-.65),top=roadAt(s,side*6.7,h);
   deco.rod(p,top,1.42,0x7e83a3);deco.rod(roadAt(s-.78,x,.12),roadAt(s-.78,side*6.7,h),.18,0xb3fbfc);
   deco.box(top,.7,.76,.65,pink);deco.rod(p,roadAt(s,x,-25),1.74,0x43455b);
   for(let i=-52;i<=52;i+=7.5){if(Math.abs(i)<6)continue;deco.rod(top,roadAt(s+i,side*9.08,.16),.11,i<0?0xffab79:0xa6b1ef)}
  }
  deco.rod(roadAt(s,-7.52,h*.76),roadAt(s,7.52,h*.76),1.06,0x494e75);
 }
 // Compact light arcade under the elevated transit line.
 for(let i=0;i<=34;i++){
  let s=1190+i*4,c=i%3?cool:pink;
  for(let side of [-1,1]){let x=side*9.13;deco.rod(roadAt(s,x,-5),roadAt(s,x,5),.54,0x192441);deco.rod(roadAt(s,x,5),roadAt(s,x*.74,7.46),.42,0x243457);deco.rod(roadAt(s-.24,x,5),roadAt(s-.24,x*.74,7.46),.08,c)}
  deco.rod(roadAt(s,-6.9,7.45),roadAt(s,6.9,7.45),.27,i%4===0?c:0x294266);
  if(i<34)deco.quad(roadAt(s,-7,7.85),roadAt(s,7,7.85),roadAt(s+4,7,7.85),roadAt(s+4,-7,7.85),0x101727);
 }
 // Curving harbor promenade and illuminated observation wheel.
 const center=vec(-233,31,9),carousel=new T.Group(),wheelBatch=new Batch(),circ=(a,r)=>vec(Math.cos(a)*r,Math.sin(a)*r,0);
 for(let i=0;i<72;i++){let a=i*TAU/72,b=(i+1)*TAU/72;for(let radius of [30,27.5])wheelBatch.rod(circ(a,radius),circ(b,radius),.32,i%12<6?0x58f6ff:0xff6597);
  if(i%3===0){wheelBatch.rod(circ(a,2),circ(a,30),.115,0x8bcbed);wheelBatch.box(circ(a,30),2.6,1.7,2.6,0xffbe79)}}
 wheelBatch.bake(carousel);carousel.position.copy(center);carousel.rotation.y=-1.05;scene.add(carousel);
 for(let k of [-1,1])deco.rod(center,center.clone().add(vec(5*k,-35,13*k)),1.8,0x463851);
 // Stylized palms: layered tapered leaf ribbons, visible against the western water.
 for(let i=0;i<79;i++){
  let s=mod(-300+i*8),side=i%2?1:-1;if(s>180&&s<LEN-175)continue;
  let root=roadAt(s,side*(13+rnd()*6),-6),tip=root.clone().add(vec(rnd()*2-1,12+rnd()*6,rnd()*3-1));
  deco.rod(root,tip,.32,0x172032);
  for(let j=0;j<12;j++){
   const a=j*2.4+i*.41,h=j%2?2.9:1.45,end=-.7+(j%4)*.46,r=3.1+Math.sin(j*i+.83)*.79;
   const frond=(t,w=0,y=0)=>tip.clone().add(vec(Math.cos(a)*r*t-Math.sin(a)*w,h*3.15*t*(1-t)+end*t+y,Math.sin(a)*r*t+Math.cos(a)*w));
   for(let i=0;i<6;i++){
    let t=i/6,u=(i+1)/6,v=.26*Math.sin(t*3.142),z=.27*Math.sin(u*3.142);
    deco.quad(frond(t,v),frond(u,z),frond(u,-z),frond(t,-v),j%2?0x19273b:0x1c2e45);
    if(i>0)for(let k of [-1,1])deco.quad(frond(t,0),frond(t+.04,.08*k),frond(t+.22,v*k*1.5,-.48),frond(t+.18,v*k*1.42,-.44),j%2?0x152135:0x1c2f45);
   }
  }
 }
 // Beacon spire above the bay.
 for(let i=0;i<17;i++){let y=8+i*9,r=26-i*.67+(i%3)*1.72;deco.box(vec(-35,y,-33),r,9.1,r,0x233755,i*.085);deco.box(vec(-35,y+4.5,-33),r+.42,.52,r+.42,i%3?cool:0xffc672,i*.085)}
 deco.rod(vec(-35,155,-33),vec(-35,196,-33),1.2,0xf6ecff);deco.box(vec(-35,196,-33),2,2,2,pink);
 const asphalt=pavement();asphalt.anisotropy=4;road.bake(scene,{map:asphalt});rail.bake(scene);deco.bake(scene);
 for(let i=0;i<4;i++){facades[i].bake(scene,{map:windows(i)});signage[i][0].bake(scene,{map:signage[i][1]})}
 glow.bake(scene,{map:discTexture('#ffffff'),blending:T.AdditiveBlending,transparent:true,opacity:.29,depthWrite:false,forceSinglePass:true});
 const hemi=new T.HemisphereLight(0xfff1fc,0x777fbc,1.86);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffc59d,2.1);sun.position.set(-6,8,-4);scene.add(sun);
 const rim=new T.DirectionalLight(0xa3e9ff,2.4);rim.position.set(4,3,6);scene.add(rim);
 const stripLight=new T.DirectionalLight(0xffe2c9,1.47);stripLight.position.set(-4,3,2);scene.add(stripLight);
 return {sky,water,carousel,buildings};
}
