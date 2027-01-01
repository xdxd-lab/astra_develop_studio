import * as T from 'three/webgpu';
import {vec,clamp,TAU} from './race.js';
import {painted,discTexture,Batch} from './world.js';
const dark=0x0c1122,blue=0x304058,metal=0x8094a7,orange=0xff603c;
let shadow,brakeMap,boostMap;
export function undercar(body,hero=false){
 shadow??=painted(128,256,(g,w,h)=>{
  g.fillStyle='#000310';g.shadowBlur=19;g.shadowColor='#000310';g.fillRect(20,28,88,200)
 });
 const ground=new T.Mesh(new T.PlaneGeometry(3.04,5.67),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,opacity:.86}));ground.rotation.x=-Math.PI/2;ground.position.y=.082;body.add(ground);
 brakeMap??=discTexture('#ff3028');boostMap??=discTexture('#27caff');
 const red=new T.MeshBasicMaterial({map:brakeMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.38}),hot=new T.MeshBasicMaterial({map:boostMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0});
 for(const side of [-1,1]){
  const trail=new T.Mesh(new T.PlaneGeometry(.98,2.86),red);trail.position.set(side*.67,.109,2.54);trail.rotation.x=-Math.PI/2;body.add(trail);
  if(hero){
   let jet=new T.Mesh(new T.PlaneGeometry(.63,2.10),hot);jet.rotation.x=-1.39;jet.position.set(side*.72,.29,2.43);body.add(jet);
   let light=new T.Mesh(new T.PlaneGeometry(1.15,.54),red);light.position.set(side*.62,.655,2.265);body.add(light);
  }
 }
 return (brake,boost)=>{red.opacity=.33+.54*brake;hot.opacity=boost?.97:0}
}
export function rival(i){
 let car=new T.Group(),B=new Batch(),color=[0xffbf3a,0x79e1ec,0xf1f6fd,0xa389ff,0x3291f9][i];
 let sections=[[-2,.7,.32],[-1.85,.88,.56],[-1.25,.94,.72],[-.75,.88,.75],[.86,.91,.80],[1.48,.94,.76],[1.99,.9,.7],[2.08,.84,.50]];
 let p=(q,j)=>{const [z,x,y]=q;return [vec(-x,.17,z),vec(-x,y-.13,z),vec(-x*.84,y,z),vec(x*.84,y,z),vec(x,y-.13,z),vec(x,.17,z)][j]};
 const cabin=[[-1,.79,.76],[-.27,.65,1.25],[.56,.68,1.29],[1.15,.78,.78]];
 for(let a of [sections,cabin])for(let k=0;k<a.length-1;k++)for(let j=0;j<5;j++){
  let c=a===cabin?(k===1&&j===2?color:j===0||j===4?0x1a2438:0x37516d):(j===0||j===4?new T.Color(color).multiplyScalar(.6).getHex():color);
  B.quad(p(a[k],j),p(a[k+1],j),p(a[k+1],j+1),p(a[k],j+1),c)
 }
 B.box(vec(0,.40,1.99),1.77,.40,.13,0x13182c);B.box(vec(0,.39,-1.96),1.55,.42,.12,0x172036);
 B.box(vec(0,.23,2.043),1.74,.1,.1,color);B.box(vec(0,.41,2.07),.42,.13,.012,0xffdca2);
 for(let s of [-1,1]){
  B.box(vec(s*.57,.586,2.049),.53,.095,.09,0xff163a);B.box(vec(s*.59,.586,2.097),.45,.042,.01,0xffddd0);
  B.box(vec(s*.55,.56,-2.025),.39,.094,.08,0xcef3ff);B.box(vec(s*.85,.83,-.50),.26,.1,.19,color);
  for(let z of [-1.28,1.27]){
   let x=s*.86;
   for(let j=0;j<14;j++){
    const p=(j,h,r)=>vec(x+h*s,.35+r*Math.cos(j*TAU/14),z+r*Math.sin(j*TAU/14));
    B.quad(p(j,-.15,.34),p(j,.12,.34),p(j+1,.12,.34),p(j+1,-.15,.34),0x0b0d16);
    B.quad(p(j,.12,.34),p(j+1,.12,.34),p(j+1,.12,.23),p(j,.12,.23),0x0d101a);
    B.quad(p(j,.12,.23),p(j+1,.12,.23),p(j+1,.12,.01),p(j,.12,.01),j%2?0xb8bfd5:0x455471);
   }
  }
 }
 if(i!==2){B.box(vec(0,.92,1.83),1.9,.08,.22,dark);for(let s of [-1,1])B.box(vec(s*.66,.788,1.82),.063,.26,.08,dark)}
 else B.box(vec(0,1.32,.14),.96,.09,.18,dark);
 B.bake(car);undercar(car);
 const lamps=[];
 if(i===2)for(let s of [-1,1]){let m=new T.Mesh(new T.BoxGeometry(.42,.11,.16),new T.MeshBasicMaterial({color:0xff2045}));m.position.set(s*.226,1.397,.14);car.add(m);lamps.push(m)}
 return {car,lights:t=>lamps.forEach((m,j)=>m.material.color.set((Math.floor(t*7)%2===j)?j===0?0xff2045:0x348fff:0x211d4f))};
}
const materials=new Map();
function material(c,lit=true){
 if(c.isMaterial)return c;
 const key=c+'-'+lit;if(!materials.has(key))materials.set(key,lit?new T.MeshStandardMaterial({color:c,metalness:.22,roughness:.55}):new T.MeshBasicMaterial({color:c}));
 return materials.get(key);
}
function mesh(root,geom,c,x,y,z,lit=true){
 let o=new T.Mesh(geom,material(c,lit));o.position.set(x,y,z);root.add(o);return o
}
const box=(r,c,x,y,z,w,h,d,lit)=>mesh(r,new T.BoxGeometry(w,h,d),c,x,y,z,lit);
function oval(r,c,x,y,z,w,h,d){
 const s=mesh(r,new T.SphereGeometry(1,16,12),c,x,y,z);s.scale.set(w,h,d);return s
}
export function cockpit(camera,mirror){
 const room=new T.Group();camera.add(room);room.name='Cabin • POV';
 const gaugeTexture=painted(512,192,()=>{});
 let digital=new T.MeshBasicMaterial({map:gaugeTexture});
 const mirrorMat=new T.MeshBasicMaterial({map:mirror,fog:false,toneMapped:false});
 const frame=new T.Group();room.add(frame);frame.position.set(.12,.319,-.905);frame.rotation.x=-.075;
 // WebGPU native render targets have their origin at the top left. Three's WebGL2 backend
 // applies its own render-target normalization, so both paths consume the same UV layout.
 // All three pieces use the same live rear lens, with the sides sampling its outer fields.
 const glass=(root,x,y,z,w,h,side=0)=>{
  let plane=new T.PlaneGeometry(w,h),uv=plane.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const u=1-uv.getX(i),v=1-uv.getY(i);
   uv.setXY(i,side?u*.50+(side<0?.5:0):u,side?.15+v*.7:v);
  }
  return mesh(root,plane,mirrorMat,x,y,z)
 };
 box(frame,dark,0,0,-.014,.443,.147,.037);box(frame,metal,0,0,.006,.426,.128,.005);glass(frame,0,0,.010,.42,.12);
 box(frame,dark,0,.119,-.025,.034,.13,.045);
 // Sculpted dash and passenger side, hood and pair of A-pillars.
 oval(room,0x10192a,.34,-.449,-.82,1.36,.30,.248);
 oval(room,0x172137,0,-.285,-.825,.397,.145,.235);
 oval(room,0xd83714,.22,-.344,-1.72,1.054,.128,.95);
 box(room,0x1a2030,.34,-.525,-.736,2.31,.31,.32);
 box(room,0x67efff,.38,-.321,-.54,2.25,.006,.02,false);
 box(room,0x2a364c,.34,.52,-.74,2.6,.19,.33);
 let gauge=mesh(room,new T.PlaneGeometry(.337,.127),digital,0,-.222,-.559);gauge.rotation.x=-.15;
 for(let s of [-1,1]){
  let post=box(room,0x182036,s*.749,-.018,-.723,.064,1.3,.11);post.rotation.z=s*.247;post.rotation.x=.203;
  box(room,dark,s*.73,-.388,-.27,.12,.32,.96);
  box(room,metal,s*.464,-.264,-.499,.17,.078,.011);
  for(let i=0;i<6;i++)box(room,0x08101c,s*.464,-.294+i*.012,-.488,.153,.008,.013);
  box(room,orange,s*.624,-.112,-.684,.181,.078,.034);
  box(room,0x071323,s*.624,-.112,-.655,.164,.075,.03);
  glass(room,s*.624,-.112,-.635,.151,.06,s);
 }
 let nav=mesh(room,new T.PlaneGeometry(.23,.123),new T.MeshBasicMaterial({map:painted(256,144,(g,w,h)=>{
  g.fillStyle='#091426';g.fillRect(0,0,w,h);g.strokeStyle='#1b354d';g.lineWidth=1;
  for(let i=0;i<250;i+=13){g.beginPath();g.moveTo(i,0);g.lineTo(i-50,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}
  g.strokeStyle='#47d9ff';g.lineWidth=5;g.beginPath();g.moveTo(66,150);g.lineTo(96,88);g.lineTo(180,88);g.lineTo(226,-4);g.stroke();
  g.fillStyle='#ff7745';g.beginPath();g.moveTo(100,81);g.lineTo(79,108);g.lineTo(105,113);g.fill();g.fillStyle='white';g.font='bold 16px sans-serif';g.fillText('NOVA  /  07',8,23)
 })}),.326,-.342,-.446);nav.rotation.y=-.18;
 for(let i=-1;i<=1;i++){
  let knob=mesh(room,new T.CylinderGeometry(.022,.022,.011,18),metal,.318+.067*i,-.433,-.412);knob.rotation.x=Math.PI/2
 }
 const axle=new T.Group(),wheel=new T.Group();room.add(axle);axle.add(wheel);axle.position.set(0,-.274,-.467);axle.rotation.x=-.29;
 const tire=mesh(wheel,new T.TorusGeometry(.171,.0195,10,60),0x111621,0,0,0);
 const stitch=mesh(wheel,new T.TorusGeometry(.158,.0025,6,60),orange,0,0,.011);
 box(wheel,orange,0,.172,.005,.022,.035,.037);
 for(let i=0;i<3;i++){let a=(i===2?-1.571:i===1?-2.99:-.15);let p=box(wheel,0x354258,.097*Math.cos(a),.097*Math.sin(a),-.005,.109,.038,.024);p.rotation.z=a}
 oval(wheel,dark,0,0,.012,.080,.06,.025);box(wheel,orange,0,0,.038,.024,.024,.004).rotation.z=.78;
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)box(wheel,j===0?orange:0x98c6d9,s*(.082+.014*j),-.014,.014,.009,.008,.004,false);
  box(wheel,metal,s*.103,.008,-.035,.022,.119,.014);
 }
 let last='';
 return{room,render(b,aspect){
  const compact=clamp(aspect/.90,.5,1);frame.position.x=.11*compact;frame.scale.setScalar(compact);
  let a=clamp(b.steer*5.9,-1.42,1.42);
  wheel.rotation.z=a;
  let key=[Math.round(b.v*3.6),Math.round(b.rpm/100),b.gear].join();
  if(key!==last){last=key;let g=gaugeTexture.image.getContext('2d');
   g.fillStyle='#041223';g.fillRect(0,0,512,192);
   g.fillStyle='#faffff';g.font='italic 900 91px sans-serif';g.textAlign='center';g.fillText(Math.round(b.v*3.6),245,131);
   g.font='bold 18px sans-serif';g.fillText('KM / H',244,164);g.fillStyle='#ff6536';g.font='italic bold 56px sans-serif';g.fillText('D'+b.gear,408,115);
   g.fillStyle='#6be6ff';g.font='bold 23px sans-serif';g.fillText(Math.round(b.rpm),78,102);g.font='bold 15px sans-serif';g.fillText('RPM',78,123);
   for(let j=0;j<32;j++){g.fillStyle=j<b.rpm/260?(j>26?'#ff5943':'#54f6ff'):'#182e40';g.fillRect(16+j*15,14,11,15)}
   gaugeTexture.needsUpdate=true;
  }
  return a;
 }};
}
