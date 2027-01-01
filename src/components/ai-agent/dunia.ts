// @ts-nocheck -- kode adegan dipindah apa adanya dari Nusantara_3D_Zyvoplan.html (three r128).
// Diorama 3D Indonesia: geometri prosedural, tanpa data petani/pembeli (itu di Peta.tsx).
import * as T from "three";
import { B, P } from "./dataPulau";

// Warna dan cahaya dibuat untuk three r128 (tanpa konversi sRGB). Peta satu-satunya pemakai three.
T.ColorManagement.enabled = false;

// Penanda memakai fungsi yang sama.
export const X = (lng: number) => lng - 118;
export const Z = (lat: number) => -(lat + 2.5);
const V = (x, y, z) => new T.Vector3(x, y, z);

export function buatDunia(S: T.Scene): { permukaan: (x: number, z: number) => number; batas: T.Box3; gerak: (t: number) => void } {
// r155+ memakai satuan cahaya fisik: intensitas lama dikali PI.
S.add(new T.HemisphereLight(0xdff0ff,0x5b5a30,.7*Math.PI));
const L=new T.DirectionalLight(0xffdca6,1.05*Math.PI);L.position.set(-18,22,10);L.castShadow=true;
Object.assign(L.shadow.camera,{left:-28,right:28,top:18,bottom:-18});L.shadow.mapSize.set(4096,4096);L.shadow.bias=-.0005;L.shadow.normalBias=.012;
const fill=new T.DirectionalLight(0x9cc4ff,.25*Math.PI);fill.position.set(15,8,-12);S.add(fill,L);
let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;
const M=c=>new T.MeshLambertMaterial({color:c});
const add=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;S.add(o);return o};

const W=2304,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
for(const p of P){c.beginPath();const sh=new T.Shape();p.forEach(([a,b],i)=>{c[i?'lineTo':'moveTo']((X(a)+24)*48,(Z(b)+10.5)*48);sh[i?'lineTo':'moveTo'](X(a),-Z(b))});c.fill();
 const e=add(new T.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:false}),[M(0x5d8a3c),M(0xcfcdc6)]);e.rotation.x=-Math.PI/2;e.position.y=-.12}
const D=c.getImageData(0,0,W,H).data,land=(x,z)=>D[(((z+10.5)*48|0)*W+((x+24)*48|0))*4+3]>128;
// [bujur, lintang, tinggi, radius]
const G=[[96.9,4,1,.8],[98.4,3.1,1,.5],[100.4,-.4,1.1,.6],[101.3,-1.7,1.5,.5],[102.5,-3,.9,.8],[103.6,-4.4,1,.6],[106.9,-6.8,1,.35],[107.6,-7.2,.8,.5],[109.2,-7.2,1.2,.3],[110.4,-7.5,1.1,.3],[112.9,-8,1.3,.35],[114,-8,1,.3],[115.5,-8.3,1.1,.25],[116.5,-8.4,1.3,.3],[118,-8.3,1,.3],[121,-8.6,.7,.5],[115.5,2,.9,1.2],[114,.3,.7,1.1],[120,-1.5,1.1,.9],[120,-3.4,1.2,.7],[124.7,1.2,.8,.4],[129.5,-3.1,.8,.6],[134,-1.2,1,.8],[136.5,-3.9,1.6,1],[138.3,-4.2,1.9,1.3],[140,-4.6,1.6,1.1],[95.7,5,.8,.5],[99.3,1.5,.8,.6],[105,-5.2,.7,.4],[108.4,-6.9,1.2,.25],[111.9,-7.9,.9,.3],[117.4,-8.3,1.1,.3],[120.4,-8.7,.9,.25],[122.8,-8.4,.7,.25],[115.9,3,1,.9],[112.5,.6,.8,.8],[116,-1,.6,.7],[119.5,-2.9,1.2,.5],[121.5,-3.8,.7,.5],[122,-1,.6,.4],[127.7,1.3,.8,.3],[127.5,-.7,.7,.3],[126.5,-3.3,.9,.4],[133.8,-3.6,.7,.5],[135,-3.6,1.2,.6],[124.2,-9.8,.8,.35],[120,-9.7,.5,.6]].map(([a,b,h,w])=>[X(a),Z(b),h,w]);
const hill=(x,z)=>G.reduce((y,[a,b,h,w])=>Math.max(y,h*Math.exp(-((x-a)**2+(z-b)**2)/((w+.22)**2*.75))),0);
const K=[[98.85,2.65,.4,.2],[100.55,-.65,.1,.18],[116.5,-.25,.28,.14],[120.6,-1.9,.13,.25],[121.5,-2.75,.24,.12],[136.35,-3.9,.22,.14],[140.5,-2.62,.25,.09],[96.9,4.62,.14,.09],[100.15,-.33,.13,.08],[101.5,-2.1,.11,.08],[103.95,-4.9,.14,.1],[107.35,-6.55,.13,.07],[115.4,-8.25,.07,.06],[115.17,-8.27,.07,.05],[116.4,-8.41,.07,.05],[123.0,.6,.16,.08],[121.25,-2.55,.18,.1],[112.2,.85,.25,.14],[122.8,-8.75,.05,.05],[134,-1.35,.09,.14]].map(([a,b,w,h])=>[X(a),Z(b),w,h]);
const lake=(x,z)=>K.some(([a,b,w,h])=>((x-a)/w)**2+((z-b)/h)**2<1);
const terr=(x,z)=>x>-13&&x<5&&z>3&&z<6.6&&hill(x,z)>.12&&hill(x,z)<.7;
const FC=new Map(),shore=(x,z)=>{const key=(x*20|0)+','+(z*20|0);let v=FC.get(key);if(v===undefined){let n=0;for(const q of [.1,.22,.36])for(let i=0;i<8;i++)n+=land(x+q*Math.cos(i*.785),z+q*Math.sin(i*.785));v=Math.max(0,Math.min(1,(n/24-.45)/.5));FC.set(key,v)}return v};
const Y=(x,z)=>{if(lake(x,z))return .235;const h=hill(x,z)*.8*shore(x,z);return .23+(terr(x,z)?Math.round(h/.08)*.08:h*(1+.14*Math.sin(x*23)*Math.sin(z*19)+.08*Math.sin(x*57+z*41)))};
{const d=.05,pos=[],col=[],k=new T.Color();for(let x=-23.5;x<23.5;x+=d)for(let z=-10;z<10;z+=d){const q=[[x,z],[x,z+d],[x+d,z],[x+d,z],[x,z+d],[x+d,z+d]];if(!q.every(p=>land(...p)))continue;
 for(const [a,b] of q){const y=Y(a,b);pos.push(a,y,b);k.set(lake(a,b)?0x3f9fc4:terr(a,b)?(Math.round(y/.08)%2?0x8fbe4a:0xb9c65c):y>1.55?0xf4f4f0:y>1.15?0x8a8174:y>.6?0x3f6b32:0x5f9140).offsetHSL(0,0,(R()-.5)*.05);col.push(k.r,k.g,k.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();{const n=g.attributes.normal,c2=g.attributes.color,p=g.attributes.position,rock=new T.Color(0x7d705c),soil=new T.Color(0x8a7a3e);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=Math.sin(x*3.1+Math.sin(z*2.3)*2)*Math.sin(z*3.7+x),f=Math.sin(x*41+z*13)*Math.sin(z*37-x*11);k.fromBufferAttribute(c2,i);if(p.getY(i)<1.55){if(v>.35)k.lerp(soil,(v-.35)*.7);k.lerp(rock,Math.max(0,Math.min(1,(.62-n.getY(i))*3)))}k.offsetHSL(0,0,f*.045);c2.setXYZ(i,k.r,k.g,k.b)}}add(g,new T.MeshLambertMaterial({vertexColors:true}))}
const d=new T.Object3D(),k=new T.Color();
function inst(g,list,cols){const m=new T.InstancedMesh(g,M(0xffffff),list.length);list.forEach(([x,y,z,sc,ry=0],i)=>{d.position.set(x,y,z);d.scale.setScalar(sc);d.rotation.set(0,ry,0);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,k.set(cols[R()*cols.length|0]))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S.add(m)}
function spots(n,ok){const a=[];for(let i=0;a.length<n&&i<n*60;i++){const x=R()*47-23.5,z=R()*20-10;if(land(x,z)&&ok(x,z))a.push([x,z])}return a}
// sawah: petak berbaris, paling rapat di Jawa dan Bali
const farm=[...spots(230,(x,z)=>x>-13&&x<-2&&z>3&&z<6.3&&hill(x,z)<.35),...spots(170,(x,z)=>hill(x,z)<.2)];
const AG=[[95.6,5.3],[97.5,3.8],[99,3.2],[100.5,-.7],[102,.5],[103.5,-3],[105.2,-5],[106.3,-6.3],[107.5,-6.4],[108.5,-6.7],[110,-7.6],[111.5,-7.4],[112.5,-7.3],[113.6,-8],[115.2,-8.45],[116.2,-8.6],[118.5,-8.6],[120.3,-8.6],[123.8,-10],[109.6,-.2],[111,-2.3],[114.6,-3],[116.9,-.6],[117.4,2.8],[119.8,-4],[120.3,-3],[122.4,-4],[123,.6],[124.7,1.2],[128,1],[128.8,-3],[132.5,-1.5],[136,-3.4],[139,-2.8],[140.4,-7.9]];
for(const [a,b] of AG)for(let i=0,n=0;i<300&&n<16;i++){const x=X(a)+R()*1.3-.65,z=Z(b)+R()*1-.5;if(land(x,z)&&hill(x,z)<.45&&!lake(x,z)){farm.push([x,z]);n++}}
const rows=[];for(const [x,z] of farm)for(let i=-2;i<=2;i++){const w=z+i*.045,h=Y(x,w);if(land(x-.12,w)&&land(x+.12,w)&&Math.abs(Y(x-.12,w)-h)<.02&&Math.abs(Y(x+.12,w)-h)<.02&&![[106.82,-6.2],[112.73,-7.27],[98.67,3.57],[107.6,-6.92],[119.43,-5.14]].some(([a,b])=>Math.hypot(x-X(a),w-Z(b))<.36))rows.push([x,h+.003,w,1])}
inst(new T.BoxGeometry(.24,.01,.027),rows,[0xc9c95a,0x9fc94f,0xd8b65a]);
for(const p of B){S.add(new T.Line(new T.BufferGeometry().setFromPoints(p.map(([a,b])=>V(X(a),Y(X(a),Z(b))+.04,Z(b)))),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75})))}
const way=(l,w,col)=>{const c=new T.CatmullRomCurve3(l.map(([a,b])=>V(X(a),0,Z(b)))).getPoints(120).map(v=>V(v.x,Y(v.x,v.z)+.025,v.z));add(new T.TubeGeometry(new T.CatmullRomCurve3(c),240,w,4),M(col));return c};
const road=[[[95.5,5.4],[98.6,3.4],[101.4,.5],[102.8,-2],[105.2,-5.3]],[[106,-6.1],[107.6,-6.9],[110.4,-7.1],[112.6,-7.4],[114.2,-8.1]],[[109.4,0],[112,-1.8],[114.6,-3.2],[116.8,-1.3],[117.1,-.5]],[[119.5,-5.1],[119.9,-3.2],[120.2,-1.4],[122,.6],[124.7,1.3]],[[137.5,-3.3],[139,-4],[140.5,-2.8]]].flatMap(l=>way(l,.018,0xd9c8a0));
const garden=spots(150,(x,z)=>hill(x,z)<.5&&!lake(x,z));
const corn=[],chili=[],fruit=[],palm=[],tea=[];
garden.forEach(([x,z],n)=>{for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=x+i*.06,b=z+j*.06;if(!land(a,b)||lake(a,b))continue;const e=[a,Y(a,b),b,1];if(n%3==0)corn.push(e);else if(n%3==1){chili.push(e);if((i+j)%2==0)fruit.push([a,e[1]+.035,b,1])}else if(x<0)palm.push(e);else tea.push(e)}});
inst(new T.ConeGeometry(.013,.09,4).translate(0,.045,0),corn,[0xb7c93f,0xd9c24a]);
inst(new T.IcosahedronGeometry(.022,0).translate(0,.02,0),chili,[0x3f7a2a]);inst(new T.IcosahedronGeometry(.009,0),fruit,[0xd8342b,0xef7a1f]);
inst(new T.SphereGeometry(.027,6,3,0,7,0,1.6),tea,[0x2f7d46,0x3c9150]);
inst(new T.CylinderGeometry(.007,.01,.1,4).translate(0,.05,0),palm,[0x7b5b39]);inst(new T.ConeGeometry(.04,.025,7,1,true).translate(0,.11,0),palm,[0x2e7d32,0x558b2f]);
inst(new T.CylinderGeometry(.04,.04,.14,8,1,false,0,Math.PI).rotateZ(Math.PI/2),spots(130,(x,z)=>hill(x,z)<.2).map(([x,z])=>[x,Y(x,z),z,1]),[0xeef7f7,0xbfe3e8]);
const CITY=[[106.82,-6.2,34],[112.73,-7.27,20],[98.67,3.57,16],[107.6,-6.92,14],[110.4,-7,10],[119.43,-5.14,14],[104.75,-2.98,10],[117.12,-.5,9],[114.59,-3.32,8],[109.33,-.03,7],[115.21,-8.66,8],[100.36,-.95,7],[101.45,.5,8],[124.84,1.48,6],[140.67,-2.55,6],[128.18,-3.69,5],[123.6,-10.17,5],[116.83,-1.25,9]].map(([a,b,n])=>[X(a),Z(b),n]);
const busy=[...CITY.map(([x,z,n])=>[x,z,.1+n*.008]),...garden.map(([x,z])=>[x,z,.17]),...road.map(v=>[v.x,v.z,.06])];
const near=(x,z)=>lake(x,z)||busy.some(([a,b,w])=>Math.abs(x-a)<w&&Math.abs(z-b)<w)||farm.some(([a,b])=>Math.abs(x-a)<.16&&Math.abs(z-b)<.16);
// model gabungan: beberapa bagian berwarna jadi satu geometri
function kit(parts){const pos=[],nor=[],col=[];for(const [g0,c0,x=0,y=0,z=0,ry=0,rz=0] of parts){const g=(g0.index?g0.toNonIndexed():g0.clone());g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);const q=new T.Color(c0),p=g.attributes.position.array;pos.push(...p);nor.push(...g.attributes.normal.array);for(let i=0;i<p.length;i+=3){const s=Math.min(1.15,.62+p[i+1]*3.4)*(.9+R()*.2);col.push(q.r*s,q.g*s,q.b*s)}}
 const o=new T.BufferGeometry();for(const [n,v] of [['position',pos],['normal',nor],['color',col]])o.setAttribute(n,new T.Float32BufferAttribute(v,3));return o}
function many(g,list,tint=[0xffffff]){const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),list.length);list.forEach(([x,y,z,sc=1,ry=0],i)=>{d.position.set(x,y,z);d.scale.setScalar(sc);d.rotation.set(0,ry,0);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,k.set(tint[R()*tint.length|0]))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S.add(m)}
const Cy=(a,b,h,n=5)=>new T.CylinderGeometry(a,b,h,n),Bl=r=>new T.IcosahedronGeometry(r,0),Bx=(w,h,e)=>new T.BoxGeometry(w,h,e),bark=0x6b4a2f;
const broad=kit([[Cy(.006,.011,.09),bark,0,.045],[Bl(.045),0x2f6b2c,0,.11],[Bl(.034),0x3f8434,.033,.095,.01],[Bl(.032),0x24561f,-.032,.1,-.012],[Bl(.028),0x55973c,.008,.145,.012],[Bl(.026),0x387a30,-.005,.092,.036]]);
const tall=kit([[Cy(.005,.01,.17),0x8a7760,0,.085],[Bl(.038),0x1d4d29,0,.18],[Bl(.03),0x2c6a36,.026,.2],[Bl(.026),0x3f8440,-.022,.215,.012]]);
const pine=kit([0,1,2].map(i=>[new T.ConeGeometry(.045-i*.01,.07,7),[0x1c4a2a,0x25592f,0x316b36][i],0,.07+i*.038]).concat([[Cy(.006,.009,.06),bark,0,.03]]));
const frond=(c,y,len,n,droop)=>[...Array(n)].flatMap((_,i)=>{const a=i*6.283/n,g=new T.PlaneGeometry(len,.024,4,1),p=g.attributes.position;for(let j=0;j<p.count;j++){const u=p.getX(j)/len+.5;p.setXYZ(j,u*len,.03*Math.sin(u*2.4)-droop*u*u+(p.getY(j)>0?0:.006),p.getY(j)*(1-u*.85))}g.computeVertexNormals();return[[g,c,0,y,0,a]]});
const coco=kit([[Cy(.005,.009,.11),0x8b6b45,.008,.055,0,0,-.14],[Cy(.004,.005,.09),0x97774f,.02,.15,0,0,-.08],...frond(0x4e9a32,.195,.11,8,.07),...frond(0x77b23c,.2,.075,5,.02),[Bl(.012),0x8a6a22,.024,.185]]);
const banana=kit([[Cy(.008,.01,.05),0x7a9a3a,0,.025],...frond(0x6fbf3e,.055,.075,6,.02)]);
const bush=kit([[Bl(.022),0x3d7a2e,0,.014],[Bl(.016),0x5a9a38,.022,.01,.006]]);
const tree=spots(24000,(x,z)=>Y(x,z)<1.1&&!near(x,z)),up=([x,z])=>[x,Y(x,z)-.004,z,.6+R()*.75,R()*6],tint=[0xffffff,0xe6f5d0,0xc8e0c0,0xfff2c4,0xb4d2b4];
[broad,broad,broad,tall,coco,banana].forEach((g,n)=>many(g,tree.filter((_,i)=>i%6==n&&!(n<3&&Y(...tree[i])>.75)).map(up),tint));
many(pine,tree.filter(p=>Y(...p)>.75&&Y(...p)<1.2).map(up),tint);
many(bush,spots(14000,(x,z)=>Y(x,z)<1.1&&!near(x,z)).map(up),tint);
const roof=(w,h,dp)=>new T.CylinderGeometry(w*.18,w*.72,h,4).rotateY(Math.PI/4).scale(1,1,dp/w);
const house=(wall,atap,atap2)=>kit([[Bx(.115,.018,.09),0x8c857a,0,.009],[Bx(.09,.05,.066),wall,0,.043],[Bx(.02,.034,.004),0x4a2e1c,0,.035,.034],[Bx(.018,.016,.004),0x2d3f4a,-.028,.048,.034],[Bx(.018,.016,.004),0x2d3f4a,.028,.048,.034],
 ...[-.05,-.017,.017,.05].map(x=>[Cy(.0025,.0025,.05),0x5a3a22,x,.043,.045]),[roof(.13,.034,.108),atap,0,.085],[roof(.082,.034,.066),atap2,0,.112],[Bx(.036,.006,.008),0x3b2a1e,0,.132]]);
const home=[...AG.map(([a,b])=>[X(a)+.2,Z(b)+.12]),...spots(170,(x,z)=>hill(x,z)<.3&&!lake(x,z))].flatMap(([x,z])=>[...Array(7)].map(()=>[x+R()*.4-.2,z+R()*.4-.2])).filter(p=>land(...p)&&!lake(...p)).map(([x,z])=>[x,Y(x,z),z,.8+R()*.35,(R()*4|0)*Math.PI/2+R()*.2]);
[house(0xf1e6cf,0xa4462c,0xb85a36),house(0xb5613a,0x3a2c22,0x52402f),house(0xd9c9a3,0x6e3b24,0x8a4c2c)].forEach((g,n)=>many(g,home.filter((_,i)=>i%3==n)));
for(const l of [[[101.3,-1.7],[102.5,-1.4],[104.4,-1.2]],[[114,.3],[112,0],[110,-.1],[109.3,0]],[[115,1],[114.8,-1.5],[114.5,-3.3]],[[110.4,-7.5],[111.6,-7.2],[112.7,-7.2]],[[138.3,-4.2],[138,-3],[137.8,-1.7]]]){
 const pts=new T.CatmullRomCurve3(l.map(([a,b])=>V(X(a),0,Z(b)))).getPoints(60).map(v=>V(v.x,Y(v.x,v.z)+.03,v.z));add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.03,5),M(0x4fb3d9))}
{const f=new T.Mesh(new T.PlaneGeometry(90,60),new T.ShadowMaterial({opacity:.18}));f.rotation.x=-Math.PI/2;f.position.y=-.13;f.receiveShadow=true;S.add(f)}
// pura meru, candi bentar, candi batu
const box=(x,y,z,w,h,d,col)=>add(new T.BoxGeometry(w,h,d),M(col),x,y+h/2,z);
function meru(x,y,z,s,n){const P2=[[Bx(.5,.05,.5),0x8d877c,0,.025],[Bx(.4,.05,.4),0x9c958a,0,.075],[Bx(.08,.1,.14),0x6f695f,0,.05,.24],[Bx(.2,.16,.2),0x9a4a2c,0,.18],[Bx(.06,.1,.01),0xd9a441,0,.16,.105],...[-1,1].flatMap(i=>[-1,1].map(j=>[Cy(.012,.012,.18),0x4a2e1c,i*.13,.19,j*.13]))];
 for(let i=0;i<n;i++){const w=.42-i*.045,h=.29+i*.115;P2.push([roof(w,.06,w),0x241c16,0,h],[roof(w*.96,.012,w*.96),0x6b4a2a,0,h-.032],[Bx(w*.3,.06,w*.3),0xa8582f,0,h+.055])}P2.push([new T.ConeGeometry(.02,.09,6),0xd9a441,0,.29+n*.115]);many(kit(P2),[[x,y,z,s]])}
function gate(x,y,z,s){const P2=[];for(const k of [-1,1]){for(let i=0;i<6;i++){const w=.13-i*.018;P2.push([Bx(w,.055,.09-i*.008),0xb5613a,k*(.06+w/2),.03+i*.065],[Bx(w+.025,.012,.11-i*.008),0xb9b2a4,k*(.06+w/2),.063+i*.065])}
 P2.push([Bx(.3,.09,.035),0xa8582f,k*.34,.045],[Bx(.31,.015,.05),0x8d877c,k*.34,.097],[Bx(.035,.09,.55),0xa8582f,k*.49,.045,-.27])}P2.push([Bx(1,.09,.035),0xa8582f,0,.045,-.55]);many(kit(P2),[[x,y,z,s]])}
function candi(x,y,z,s){for(let i=0;i<5;i++)box(x,y+i*.07*s,z,(.62-i*.11)*s,.07*s,(.62-i*.11)*s,0x77736a);add(new T.ConeGeometry(.08*s,.2*s,8),M(0x6a665e),x,y+.45*s,z)}
const at=(a,b,f)=>{const x=X(a),z=Z(b);f(x,Math.max(Y(x,z),.22),z)};
for(const [a,b] of [[115.45,-8.4],[115.26,-8.5],[115.09,-8.8],[115.17,-8.6],[115.6,-8.45],[116.1,-8.55]])at(a,b,(x,y,z)=>{meru(x,y,z,.4,5);meru(x+.14,y,z+.03,.3,3);gate(x,y,z+.15,.4)});
at(110.2,-7.61,(x,y,z)=>candi(x,y,z,.7));at(110.49,-7.75,(x,y,z)=>{candi(x,y,z,.45);candi(x+.22,y,z,.6);candi(x+.44,y,z,.45)});
// air terjun: tebing, tirai air, kolam
for(const [a,b] of [[115.2,-8.3],[107.5,-7.1],[100.6,-.6],[120,-3],[137.2,-3.9],[114.2,.6]])at(a,b,(x,y,z)=>{add(new T.DodecahedronGeometry(.16),M(0x6d6a5c),x,y+.06,z-.05);box(x,y,z+.075,.06,.25,.012,0xf2ffff);add(new T.CylinderGeometry(.12,.12,.02,16),M(0x55c7d6),x,y+.01,z+.18)});
// gunung api: kawah dan asap
// gedung tinggi berjendela, masjid, Monas, bandara
const win=(base,glass)=>{const e=document.createElement('canvas');e.width=64;e.height=128;const g=e.getContext('2d');g.fillStyle=base;g.fillRect(0,0,64,128);g.fillStyle=glass;for(let y=6;y<124;y+=10)for(let x=5;x<60;x+=11)g.fillRect(x,y,7,6);return new T.CanvasTexture(e)};
const skins=[['#dfe6ea','#3f6f91'],['#5b7f99','#bfe0ee'],['#e8dcc3','#6b5a48'],['#44525e','#f3d98a']].map(([a,b])=>new T.MeshLambertMaterial({map:win(a,b)}));
const tower=new T.BoxGeometry(1,1,1).translate(0,.5,0),lots=skins.map(()=>[]);
for(const [x,z,n] of CITY)for(let i=0;i<n*2;i++){const q=Math.sqrt(R())*(.08+n*.007),a=R()*6.283,px=x+q*Math.cos(a),pz=z+q*Math.sin(a);if(!land(px,pz))continue;const tall=(1-q/(.09+n*.007));lots[R()*4|0].push([px,Y(px,pz),pz,.03+R()*.025,.05+tall*n*.011*(.4+R())])}
lots.forEach((l,i)=>{const m=new T.InstancedMesh(tower,skins[i],l.length);l.forEach(([x,y,z,w,h],j)=>{d.position.set(x,y,z);d.scale.set(w,h,w);d.rotation.set(0,0,0);d.updateMatrix();m.setMatrixAt(j,d.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S.add(m)});
const mosque=kit([[Bx(.16,.06,.12),0xf4f1e8,0,.03],[new T.SphereGeometry(.045,10,6,0,6.3,0,1.6),0x2f8f7a,0,.06],...[-1,1].flatMap(i=>[[Cy(.008,.008,.17),0xf4f1e8,i*.095,.085],[new T.ConeGeometry(.013,.035,6),0x2f8f7a,i*.095,.187]])]);
many(mosque,CITY.map(([x,z])=>[x+.14,Y(x+.14,z+.12),z+.12]));
{const [x,z]=CITY[0],y=Y(x,z);many(kit([[Bx(.14,.03,.14),0xcfc9bb,0,.015],[Cy(.012,.028,.5,4),0xf2efe6,0,.28],[Bx(.06,.025,.06),0xcfc9bb,0,.54],[new T.ConeGeometry(.022,.07,6),0xe8b52e,0,.59]]),[[x,y,z,1.2]])}
const plane=kit([[Bx(.16,.022,.022),0xffffff,0,.02],[Bx(.035,.006,.15),0xdfe6ea,.005,.02],[Bx(.025,.04,.006),0xd8342b,-.07,.045]]);
for(const [a,b] of [[106.5,-6.12],[112.95,-7.4],[98.9,3.65],[119.6,-5.06],[115.17,-8.75],[140.45,-2.57]]){const x=X(a),z=Z(b),y=Y(x,z);add(new T.BoxGeometry(.55,.008,.07),M(0x4a4f55),x,y+.012,z);many(plane,[[x-.12,y+.015,z],[x+.15,y+.2,z-.08,1,.5]])}
// ---- kehidupan: asap, mobil, kapal, pesawat, burung. Tanpa bayangan karena peta bayangan dihitung sekali. ----
const hidup=(g,n,m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;S.add(o);return o};
const taruh=(o,i,x,y,z,ry=0,sc=1,rz=0)=>{d.position.set(x,y,z);d.rotation.set(0,ry,rz);d.scale.setScalar(sc);d.updateMatrix();o.setMatrixAt(i,d.matrix)};

const asap=[1,3,8,9,11,12].flatMap(i=>[...Array(6)].map((_,j)=>{const [a,b,h]=G[i],o=add(new T.IcosahedronGeometry(.07,1),new T.MeshLambertMaterial({color:0xf4f1ea,transparent:true}),a,h,b);o.castShadow=false;return {o,a,b,h,f:j/6}}));

const mobil=hidup(kit([[Bx(.1,.04,.055),0xffffff,0,.025],[Bx(.05,.03,.05),0xdfe6ea,-.01,.06]]),25);
for(let i=0;i<25;i++)mobil.setColorAt(i,k.set([0xffffff,0xd8342b,0x2b6c9e,0xf2b134][i%4]));

// kapal berlayar melingkar; hanya lintasan yang seluruhnya di laut
const lintas=[];
for(let i=0;lintas.length<28&&i<3000;i++){const x=R()*46-23,z=R()*18-9,q=.3+R()*.7;
 if([...Array(16)].every((_,j)=>!land(x+q*Math.cos(j*.393),z+q*.6*Math.sin(j*.393))&&!land(x+(q+.2)*Math.cos(j*.393),z+(q*.6+.2)*Math.sin(j*.393))))lintas.push([x,z,q,R()*6.283])}
const kapal=hidup(kit([[Bx(.28,.06,.09),0xa83a32,0,.03],[Bx(.26,.02,.1),0xf4f2ea,0,.07],[Bx(.1,.06,.07),0xf4f2ea,-.05,.11],[Bx(.03,.07,.03),0x33424d,-.07,.17],[Bx(.3,.004,.025),0xbfe3e8,-.3,.004]]),lintas.length);

const UDARA=[[106.5,-6.12],[98.9,3.65],[119.6,-5.06],[112.95,-7.4],[140.45,-2.57],[115.17,-8.75]].map(([a,b])=>V(X(a),.4,Z(b)));
const rute=UDARA.map((a,i)=>{const b=UDARA[(i+1)%UDARA.length],m=a.clone().lerp(b,.5);m.y+=1+a.distanceTo(b)*.12;return new T.QuadraticBezierCurve3(a,m,b)});
const pesawat=hidup(kit([[Bx(.32,.04,.045),0xffffff],[Bx(.07,.012,.3),0xdfe6ea,.01],[Bx(.05,.08,.012),0xd8342b,-.14,.05]]),rute.length);

const burung=hidup(kit([[Bx(.02,.008,.09),0xffffff,0,0,.04,.5],[Bx(.02,.008,.09),0xffffff,0,0,-.04,-.5]]),36);
// Awan tipis lembut melayang di atas nusantara (tanpa bayangan agar ringan di GPU).
const awanGeo=kit([[new T.SphereGeometry(.42,10,7),0xffffff,0,0,0],[new T.SphereGeometry(.32,10,7),0xf7fbf8,.34,-.05,.04],[new T.SphereGeometry(.28,10,7),0xf4f9f6,-.32,-.06,-.03],[new T.SphereGeometry(.24,10,7),0xffffff,.1,.12,.02]]);
awanGeo.scale(1,.5,1);
const awanList=[...Array(7)].map((_,i)=>({x:-22+i*7+R()*2,y:3.0+R()*1.1,z:-6+R()*11,sc:.8+R()*.65,spd:.14+R()*.12,bob:R()*6.28}));
const awan=hidup(awanGeo,awanList.length,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));
// Kilau tipis riak kapal di perairan.
const ombakGeo=new T.RingGeometry(.17,.195,24).rotateX(-Math.PI/2);
const ombakMat=new T.MeshBasicMaterial({color:0xa8dce9,transparent:true,opacity:.18,depthWrite:false});
const ombak=new T.InstancedMesh(ombakGeo,ombakMat,lintas.length);ombak.frustumCulled=false;S.add(ombak);
const titik=new T.Vector3(),arah=new T.Vector3();

function gerak(t){
 asap.forEach(({o,a,b,h,f})=>{const u=(t*.12+f)%1;o.position.set(a+u*.5,.3+h+u*.7,b);o.scale.setScalar(.5+u*1.6);o.material.opacity=.72*(1-u)});
 for(let i=0;i<25;i++){const r=i%5,n=121,u=(t*.025+(i/25)*5)%2,p=u<1?u:2-u,j=Math.min(n-2,p*(n-1)|0),a=road[r*n+j],b=road[r*n+j+1],c=p*(n-1)-j;
  taruh(mobil,i,a.x+(b.x-a.x)*c,a.y+(b.y-a.y)*c,a.z+(b.z-a.z)*c,Math.atan2(a.z-b.z,b.x-a.x)+(u<1?0:Math.PI))}
 lintas.forEach(([x,z,q,f],i)=>{const u=f+t*.12/q,kx=x+q*Math.cos(u),kz=z+q*.6*Math.sin(u),w=((t*.55+i*.31)%1);
  taruh(kapal,i,kx,Math.sin(t*2+i)*.012,kz,Math.atan2(-q*.6*Math.cos(u),-q*Math.sin(u)),1,Math.sin(t*1.5+i)*.045);
  taruh(ombak,i,kx,-0.08,kz,0,.6+w*2.4,0)});
 ombakMat.opacity=.22+.08*Math.sin(t*1.6);
 rute.forEach((c,i)=>{const u=(t*.045+i*.17)%1;c.getPoint(u,titik);c.getTangent(u,arah);taruh(pesawat,i,titik.x,titik.y,titik.z,Math.atan2(-arah.z,arah.x),Math.min(1,u*8,(1-u)*8)*1.4,Math.sin(t*1.2+i)*.08)});
 awanList.forEach((c,i)=>{const x=((c.x+26+t*c.spd)%52)-26;taruh(awan,i,x,c.y+Math.sin(t*.35+c.bob)*.08,c.z,Math.sin(t*.08+c.bob)*.12,c.sc)});
 // kawanan burung: 6 kelompok, masing-masing 6 ekor
 for(let i=0;i<36;i++){const g=i/6|0,[a,b]=G[[0,3,8,12,14,19][g]%G.length],u=t*.25+g*2+(i%6)*.12,q=.8+(i%3)*.12;
  taruh(burung,i,a+q*Math.cos(u),1.7+Math.sin(t*3+i)*.07,b+q*.6*Math.sin(u),Math.atan2(-.6*Math.cos(u),-Math.sin(u)),1+Math.sin(t*9+i)*.25)}
 for(const o of [mobil,kapal,ombak,pesawat,awan,burung])o.instanceMatrix.needsUpdate=true;
}
gerak(0);

const batas=new T.Box3();
for(const p of P)for(const [a,b] of p)batas.expandByPoint(V(X(a),-.12,Z(b))).expandByPoint(V(X(a),1,Z(b)));
return {permukaan:(x,z)=>land(x,z)?Y(x,z):.22,batas,gerak};
}
