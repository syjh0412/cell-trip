// 세포 3D 모형 — 단면이 보이는 동물 세포·식물 세포 (Three.js r160)
import * as T from './vendor/three.module.min.js';

/* ---------- 작은 도구 ---------- */
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function wobble(g,amp,f=1.3,seed=0){const p=g.attributes.position,v=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();
    const d=Math.sin(v.x*f*2.1+seed)*Math.sin(v.y*f*1.7+seed*2)*Math.sin(v.z*f*1.9+seed*3)+.5*Math.sin(v.x*f*4.3+v.y*f*3.1+seed)*Math.sin(v.z*f*3.7+seed);
    v.addScaledVector(n,d*amp);p.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();return g;}
function roundedBox(w,h,d,r,seg=10){const g=new T.BoxGeometry(w,h,d,seg,seg,seg),p=g.attributes.position,v=new T.Vector3(),q=new T.Vector3();
  const hx=w/2-r,hy=h/2-r,hz=d/2-r;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(T.MathUtils.clamp(v.x,-hx,hx),T.MathUtils.clamp(v.y,-hy,hy),T.MathUtils.clamp(v.z,-hz,hz));
    const n=v.clone().sub(q);if(n.lengthSq()>1e-9){n.normalize();v.copy(q).addScaledVector(n,r);}p.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();return g;}
function merge(list){let n=0;const parts=list.map(g=>{const u=g.index?g.toNonIndexed():g;n+=u.attributes.position.count;return u;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;
  parts.forEach(u=>{pos.set(u.attributes.position.array,o);nor.set(u.attributes.normal.array,o);o+=u.attributes.position.count*3;});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));return g;}
function placed(g,pos,rot=[0,0,0],scl=[1,1,1]){const m=new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...scl));const c=g.clone();c.applyMatrix4(m);return c;}
function bumpTex(kind,seed=1){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=rng(seed);
  x.fillStyle='#808080';x.fillRect(0,0,256,256);
  if(kind==='grain'){for(let i=0;i<2600;i++){const v=110+r()*70|0;x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.arc(r()*256,r()*256,1+r()*2.2,0,7);x.fill();}}
  if(kind==='pores'){for(let i=0;i<150;i++){x.fillStyle='#2a2a2a';x.beginPath();x.arc(r()*256,r()*256,3.2,0,7);x.fill();}}
  if(kind==='fiber'){for(let i=0;i<500;i++){const v=90+r()*80|0;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=1+r()*1.5;x.beginPath();const y=r()*256,x0=r()*256;x.moveTo(x0,y);x.lineTo(x0+40+r()*90,y+(r()-.5)*14);x.stroke();}}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t;}

/* ---------- 단면 뚜껑(스텐실) ---------- */
function makeCut(N,d){N=new T.Vector3(...N).normalize();return{N,d,local:new T.Plane(N.clone().negate(),d),world:new T.Plane(),eps:0};}
function capped(group,geom,surfMat,capMat,cut,order){
  surfMat.clippingPlanes=[cut.world];surfMat.clipShadows=true;
  const surf=new T.Mesh(geom,surfMat);surf.castShadow=surf.receiveShadow=true;group.add(surf);
  const base={depthWrite:false,depthTest:false,colorWrite:false,stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,clippingPlanes:[cut.world],transparent:true};
  const mb=new T.MeshBasicMaterial({...base,side:T.BackSide,stencilFail:T.IncrementWrapStencilOp,stencilZFail:T.IncrementWrapStencilOp,stencilZPass:T.IncrementWrapStencilOp});
  const mf=new T.MeshBasicMaterial({...base,side:T.FrontSide,stencilFail:T.DecrementWrapStencilOp,stencilZFail:T.DecrementWrapStencilOp,stencilZPass:T.DecrementWrapStencilOp});
  const a=new T.Mesh(geom,mb),b=new T.Mesh(geom,mf);a.renderOrder=b.renderOrder=order;group.add(a,b);
  Object.assign(capMat,{stencilWrite:true,stencilRef:0,stencilFunc:T.NotEqualStencilFunc,stencilFail:T.ReplaceStencilOp,stencilZFail:T.ReplaceStencilOp,stencilZPass:T.ReplaceStencilOp,transparent:true});
  const cap=new T.Mesh(new T.PlaneGeometry(12,12),capMat);cut.eps+=.004;
  cap.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),cut.N);cap.position.copy(cut.N).multiplyScalar(cut.d+cut.eps);
  cap.renderOrder=order+.5;cap.receiveShadow=true;cap.onAfterRender=r=>r.clearStencil();group.add(cap);
  return surf;}
const phys=(color,o={})=>new T.MeshPhysicalMaterial(Object.assign({color,roughness:.5,metalness:0,clearcoat:.35,clearcoatRoughness:.4},o));
const flat=(color,o={})=>new T.MeshStandardMaterial(Object.assign({color,roughness:.75,metalness:0},o));
function solid(group,geom,mat,part){const m=new T.Mesh(geom,mat);m.castShadow=m.receiveShadow=true;m.userData.part=part;group.add(m);return m;}

/* ---------- 색 (뜻마다 하나) ---------- */
export const COL={mem:0xd96f48,gel:0xefbf9c,nuc:0x7d50cf,nucIn:0xae86e6,nucleolus:0x4a2a96,mito:0xeb9f1c,mitoIn:0xf6d27a,chl:0x23872b,chlIn:0x9fd67c,grana:0x14611f,wall:0x86b955,wallCut:0xa9d477,gelP:0xdbe6a4};

/* ---------- 공통 소기관 ---------- */
function nucleus(group,cuts,center,R,order,seed){
  const N=[.45,.75,.48],c=new T.Vector3(...center),n=new T.Vector3(...N).normalize();
  const cut=makeCut(N,c.dot(n)+R*.22);cut.pick=p=>p.distanceTo(c)<R*1.03?'nuc':null;cuts.push(cut);
  const gO=wobble(new T.IcosahedronGeometry(R,24),R*.025,2.2/R,seed).translate(...center);
  const gI=new T.IcosahedronGeometry(R*.93,16).translate(...center);
  const s=capped(group,gO,phys(COL.nuc,{bumpMap:bumpTex('pores',seed),bumpScale:1.2,roughness:.55}),flat(COL.nuc),cut,order);s.userData.part='nuc';
  const s2=capped(group,gI,flat(COL.nucIn),flat(COL.nucIn),cut,order+1);s2.userData.part='nuc';
  const nl=c.clone().addScaledVector(n,R*.1).add(new T.Vector3(R*.12,0,R*.1));
  solid(group,wobble(new T.IcosahedronGeometry(R*.34,20),R*.03,3.2/R,seed+3).translate(nl.x,nl.y,nl.z),phys(COL.nucleolus,{roughness:.65}),'nuc');
  return order+2;}
function mitoGeom(len=.55,r=.17){return new T.CapsuleGeometry(r,len,10,24);}
function mitochondria(group,cuts,list,open,order){
  // 통째로 보이는 것
  list.forEach((m,i)=>solid(group,placed(wobble(mitoGeom(),.012,6,i),m.p,m.r),phys(COL.mito,{roughness:.45}),'mito'));
  // 반으로 잘라 속이 보이는 것 하나
  const len=.75,r=.21,M=new T.Matrix4().compose(new T.Vector3(...open.p),new T.Quaternion().setFromEuler(new T.Euler(...open.r)),new T.Vector3(1,1,1));
  const n=new T.Vector3(0,0,1).applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...open.r)));
  const up=new T.Vector3(...open.cutN).normalize(),c=new T.Vector3(...open.p),cut=makeCut(open.cutN,c.dot(up)+.02);
  const Mi=M.clone().invert();cut.pick=p=>{const q=p.clone().applyMatrix4(Mi),y=T.MathUtils.clamp(q.y,-len/2,len/2);return Math.hypot(q.x,q.y-y,q.z)<r*1.06?'mito':null;};cuts.push(cut);
  const gO=mitoGeom(len,r).applyMatrix4(M),gI=mitoGeom(len-.02,r*.84).applyMatrix4(M);
  const plates=[];for(let i=0;i<7;i++){const y=-len/2+.06+i*(len-.12)/6,side=i%2?1:-1;plates.push(new T.BoxGeometry(r*1.25,.035,r*1.9).translate(side*r*.3,y,0));}
  const gC=merge(plates).applyMatrix4(M);
  capped(group,gO,phys(COL.mito,{roughness:.45}),flat(0xd9951a),cut,order).userData.part='mito';
  capped(group,gI,flat(COL.mitoIn),flat(COL.mitoIn),cut,order+1).userData.part='mito';
  capped(group,gC,flat(0xd9951a),flat(0xd9951a),cut,order+2).userData.part='mito';
  return order+3;}
function granules(group,count,inside,seed,color){const r=rng(seed),g=new T.SphereGeometry(.02,6,5),m=new T.InstancedMesh(g,flat(color,{roughness:.9}),count),d=new T.Object3D();let i=0,guard=0;
  while(i<count&&guard++<count*40){const p=new T.Vector3((r()*2-1)*2.2,(r()*2-1)*1.6,(r()*2-1)*2.2);if(!inside(p))continue;d.position.copy(p);d.scale.setScalar(.6+r());d.updateMatrix();m.setMatrixAt(i++,d.matrix);}
  m.count=i;group.add(m);return m;}

/* ---------- 동물 세포 ---------- */
export function buildAnimal(){
  const g=new T.Group(),cuts=[];const R=2,cellCut=makeCut([.12,1,.22],.18);cuts.push(cellCut);
  const body=wobble(new T.IcosahedronGeometry(R,40),.09,.75,2);body.scale(1.08,.86,1);
  const inner=body.clone().scale(.972,.972,.972);
  capped(g,body,phys(COL.mem,{bumpMap:bumpTex('grain',5),bumpScale:.6,roughness:.42,clearcoat:.6}),flat(COL.mem),cellCut,1).userData.part='mem';
  capped(g,inner,flat(COL.gel),phys(COL.gel,{roughness:.3,clearcoat:.7,clearcoatRoughness:.25}),cellCut,2).userData.part='cyto';
  let o=nucleus(g,cuts,[-.25,.2,-.1],.9,3,11);
  const L=[[1.15,.2,.35,[.3,.4,1.2]],[.95,.22,-.95,[1.2,.2,.5]],[-1.35,.2,.75,[.4,1.1,1.4]],[-1.3,.24,-.85,[1.3,.5,.3]],[.1,.2,1.35,[.2,.3,1.5]],[1.55,.18,-.3,[1.4,1.0,.2]],[-.55,.2,-1.45,[.2,.2,1.57]],[.75,.2,1.15,[1.1,.6,.9]]];
  o=mitochondria(g,cuts,L.map(a=>({p:[a[0],a[1],a[2]],r:a[3]})),{p:[.35,.33,.95],r:[Math.PI/2,0,.5],cutN:[.1,1,.15]},o);
  const capN=cellCut.N;
  granules(g,520,p=>{const q=p.clone();q.x/=1.08;q.y/=.86;return q.length()<R*.9&&p.dot(capN)<cellCut.d+.03&&p.dot(capN)>cellCut.d-.02&&p.distanceTo(new T.Vector3(-.25,.2,-.1))>1.0;},7,0xc98f6c);
  cellCut.pick=p=>{const q=new T.Vector3(p.x/1.08,p.y/.86,p.z).length();return q<R*.955?'cyto':q<R*1.02?'mem':null;};
  g.userData.cuts=cuts;return g;}

/* ---------- 식물 세포 ---------- */
export function buildPlant(){
  const g=new T.Group(),cuts=[];const W=3.7,H=2.5,D=2.7,cellCut=makeCut([.1,1,.2],.3);cuts.push(cellCut);
  capped(g,roundedBox(W,H,D,.26),phys(COL.wall,{bumpMap:bumpTex('fiber',3),bumpScale:.9,roughness:.6,clearcoat:.2}),flat(COL.wallCut),cellCut,1).userData.part='wall';
  capped(g,roundedBox(W-.3,H-.3,D-.3,.18),flat(COL.mem),flat(COL.mem),cellCut,2).userData.part='mem';
  capped(g,roundedBox(W-.38,H-.38,D-.38,.15),flat(COL.gelP),phys(COL.gelP,{roughness:.3,clearcoat:.7,clearcoatRoughness:.25}),cellCut,3).userData.part='cyto';
  let o=nucleus(g,cuts,[-.75,.3,-.2],.72,4,21);
  // 엽록체: 통째 + 속이 보이는 것 둘
  const cg=()=>new T.SphereGeometry(1,28,18).scale(.36,.17,.25);
  const C=[[1.25,.3,.55,.4],[.2,.32,.85,2.2],[1.3,.3,-.6,1.3],[.35,.3,-.85,.2],[-1.35,.28,.85,1.0],[-.3,.3,.95,2.8],[.75,.34,-.05,.9],[-1.45,.3,-.9,2.0],[.95,.28,1.0,1.7],[-.1,.3,-.25,2.5],[1.5,.3,.05,.3]];
  C.forEach((c,i)=>solid(g,placed(wobble(cg(),.008,9,i),[c[0],c[1],c[2]],[.25*Math.sin(i),c[3],.2*Math.cos(i*2)]),phys(COL.chl,{roughness:.5,bumpMap:bumpTex('grain',40+i),bumpScale:.5}),'chl'));
  [[.55,.4,.45,.6],[-.75,.4,.6,-.4]].forEach((c,k)=>{const rot=[0,c[3],0],M=new T.Matrix4().compose(new T.Vector3(c[0],c[1],c[2]),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(1.25,1.25,1.25));
    const cut=makeCut([.05,1,.12],c[1]+.015);const Mi=M.clone().invert();cut.pick=p=>{const q=p.clone().applyMatrix4(Mi);return (q.x/.36)**2+(q.y/.17)**2+(q.z/.25)**2<1.08?'chl':null;};cuts.push(cut);
    const gO=cg().applyMatrix4(M),gI=cg().scale(.9,.84,.88).applyMatrix4(M);
    const st=[];for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){if(Math.abs(i)===2&&j!==0)continue;for(let h=0;h<4;h++)st.push(new T.CylinderGeometry(.043,.043,.02,12).translate(i*.115,-.05+h*.03,j*.11));}
    const gG=merge(st).applyMatrix4(M);
    capped(g,gO,phys(COL.chl,{roughness:.5}),flat(0x2f9230),cut,o).userData.part='chl';
    capped(g,gI,flat(COL.chlIn),flat(COL.chlIn),cut,o+1).userData.part='chl';
    capped(g,gG,flat(COL.grana),flat(COL.grana),cut,o+2).userData.part='chl';o+=3;});
  o=mitochondria(g,cuts,[[-1.4,.3,.1,[.3,.4,1.2]],[.5,.3,-.5,[1.2,.3,.6]],[1.45,.32,-1.0,[.2,1.0,1.5]]].map(a=>({p:[a[0],a[1],a[2]],r:a[3]})).map(m=>m),{p:[-.25,.42,-.95],r:[Math.PI/2,0,1.2],cutN:[.05,1,.12]},o);
  g.children.filter(m=>m.userData.part==='mito').forEach(m=>{});
  granules(g,360,p=>Math.abs(p.x)<W/2-.3&&Math.abs(p.z)<D/2-.3&&p.dot(cellCut.N)<cellCut.d+.03&&p.dot(cellCut.N)>cellCut.d-.02&&p.distanceTo(new T.Vector3(-.75,.3,-.2))>.85,9,0xa9b96a);
  cellCut.pick=p=>{const ax=Math.abs(p.x),az=Math.abs(p.z);if(ax>W/2||az>D/2)return null;const m=Math.min(W/2-ax,D/2-az);return m<.15?'wall':m<.2?'mem':'cyto';};
  g.userData.cuts=cuts;g.scale.setScalar(.92);return g;}


/* ---------- 여러 가지 세포 ---------- */
const tube=(pts,r,seg=48,rs=12)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),seg,r,rs,false);
function rbcGeom(){const pr=[[0,-.07],[.3,-.085],[.6,-.17],[.85,-.235],[.97,-.17],[1.02,0],[.97,.17],[.85,.235],[.6,.17],[.3,.085],[0,.07]];
  const c=new T.SplineCurve(pr.map(p=>new T.Vector2(Math.max(p[0],.0001),p[1])));return new T.LatheGeometry(c.getPoints(40),40);}
export function buildRBC(){const g=new T.Group();
  const pipe=new T.Mesh(new T.CylinderGeometry(1.2,1.2,7,48,1,true,Math.PI/2,Math.PI),phys(0xe7a5a0,{side:T.DoubleSide,roughness:.55}));pipe.rotation.z=Math.PI/2;pipe.rotation.x=-.25;pipe.receiveShadow=true;g.add(pipe);
  const geo=rbcGeom(),cells=[];for(let i=0;i<5;i++){const m=solid(g,geo,phys(0xc4222c,{roughness:.35,clearcoat:.6}),'rbc');m.scale.setScalar(.62);m.userData.o=i*1.5;m.userData.tilt=[.5+i*.7,i*1.1,1.2+i*.4];cells.push(m);}
  g.userData.tick=t=>cells.forEach((m,i)=>{const x=((t*.35+m.userData.o)%7.5)-3.75;m.position.set(x,.05+.12*Math.sin(t*1.3+i),.1*Math.cos(t+i*2));m.rotation.set(m.userData.tilt[0]+t*.25,m.userData.tilt[1],m.userData.tilt[2]+t*.2);});
  g.userData.cuts=[];g.userData.cam=[0,3.6,7.6];return g;}
export function buildNeuron(){const g=new T.Group(),col=0xb9a6de,mat=()=>phys(col,{roughness:.5});
  solid(g,wobble(new T.IcosahedronGeometry(.62,24),.05,2.4,3).translate(-1.7,0,0),mat(),'n');
  const D=[[[-1.7,0,0],[-2.3,.6,.2],[-2.9,.9,.5],[-3.3,1.5,.6]],[[-2.3,.6,.2],[-2.6,1.2,-.2],[-2.7,1.7,-.5]],[[-1.7,0,0],[-2.4,-.5,-.2],[-3.0,-.7,-.6],[-3.5,-1.2,-.5]],[[-2.4,-.5,-.2],[-2.6,-1.1,.2],[-2.5,-1.6,.5]],[[-1.7,0,0],[-1.5,.8,-.3],[-1.2,1.4,-.7],[-1.3,1.9,-1.0]],[[-1.7,0,0],[-1.6,-.8,.4],[-1.2,-1.4,.7],[-1.0,-1.9,.6]],[[-1.7,0,0],[-2.3,.1,.7],[-2.8,.2,1.3]]];
  D.forEach((d,i)=>solid(g,tube(d,i%2?.055:.085,24,8),mat(),'n'));
  const ax=[[-1.7,0,0],[-.6,-.1,.1],[.6,.12,-.05],[1.8,0,.1],[2.9,.05,0]];solid(g,tube(ax,.1,60,10),mat(),'n');
  [[[2.9,.05,0],[3.3,.4,.2],[3.6,.7,.3]],[[2.9,.05,0],[3.4,0,-.2],[3.8,-.1,-.3]],[[2.9,.05,0],[3.3,-.4,.2],[3.5,-.8,.4]]].forEach(d=>{solid(g,tube(d,.05,16,8),mat(),'n');const e=d[2];solid(g,new T.SphereGeometry(.1,12,10).translate(...e),mat(),'n');});
  const cur=new T.CatmullRomCurve3(ax.map(p=>new T.Vector3(...p))),sig=new T.Mesh(new T.SphereGeometry(.17,16,12),new T.MeshBasicMaterial({color:0xfff2a8}));g.add(sig);
  const glow=new T.PointLight(0xffe27a,3,2.5);sig.add(glow);
  g.userData.tick=t=>{sig.position.copy(cur.getPoint((t*.45)%1));};
  g.userData.cuts=[];g.userData.cam=[0,3.2,8.4];return g;}
export function buildGut(){const g=new T.Group(),cuts=[],cut=makeCut([.25,.1,1],.12);cuts.push(cut);
  capped(g,roundedBox(1.5,2.9,1.5,.2),phys(0xe59a82,{roughness:.45,bumpMap:bumpTex('grain',8),bumpScale:.5}),flat(0xd96f48),cut,1);
  capped(g,roundedBox(1.42,2.82,1.42,.17),flat(COL.gel),phys(COL.gel,{roughness:.3,clearcoat:.6}),cut,2);
  solid(g,wobble(new T.IcosahedronGeometry(.42,20),.02,4,5).translate(0,-.7,.05),phys(COL.nuc,{roughness:.55}),'nuc');
  [[.35,.35,.2,[.3,.2,1.2]],[-.3,.75,.15,[1.2,.3,.3]],[-.35,-.1,.2,[.5,.9,1.5]]].forEach((a,i)=>solid(g,placed(wobble(mitoGeom(.3,.1),.008,7,i),[a[0],a[1],a[2]],a[3]),phys(COL.mito,{roughness:.45}),'mito'));
  const vg=new T.CapsuleGeometry(.045,.5,4,8),vm=new T.InstancedMesh(vg,phys(0xe59a82,{roughness:.5}),121),d=new T.Object3D();let k=0;
  for(let i=0;i<11;i++)for(let j=0;j<11;j++){d.position.set(-.6+i*.12,1.45+.27,-.6+j*.12);d.rotation.set((Math.sin(i*3+j)*.06),0,Math.cos(i+j*2)*.06);d.updateMatrix();vm.setMatrixAt(k++,d.matrix);}
  vm.castShadow=true;g.add(vm);
  const food=[];for(let i=0;i<7;i++){const m=new T.Mesh(new T.SphereGeometry(.07,10,8),phys(0xffe08a,{emissive:0x664400,roughness:.3}));m.userData.o=i*.43;m.userData.x=-.55+i*.18;m.userData.z=(i%3-1)*.35;g.add(m);food.push(m);}
  g.userData.tick=t=>food.forEach(m=>{const u=(t*.3+m.userData.o)%1;m.position.set(m.userData.x,3.1-u*1.2,m.userData.z);m.scale.setScalar(u>.85?(1-u)/.15:1);});
  g.userData.cuts=cuts;g.userData.cam=[0,3.4,7.6];g.userData.look=[0,.3,0];return g;}
export function buildXylem(){const g=new T.Group(),wood=()=>phys(0xcda571,{side:T.DoubleSide,roughness:.7,bumpMap:bumpTex('fiber',6),bumpScale:.7}),dark=()=>phys(0x94693a,{roughness:.7});
  for(let s=0;s<3;s++){const y=-1.6+s*1.6,m=new T.Mesh(new T.CylinderGeometry(.82,.82,1.52,40,1,true,Math.PI*.5,Math.PI),wood());m.position.y=y;m.castShadow=m.receiveShadow=true;g.add(m);
    for(let r=0;r<4;r++){const tr=new T.Mesh(new T.TorusGeometry(.8,.045,8,32,Math.PI),dark());tr.rotation.set(Math.PI/2,0,0);tr.rotation.z=0;tr.position.y=y-.55+r*.37;tr.rotation.y=0;tr.rotateZ(Math.PI);g.add(tr);}
    const rim=new T.Mesh(new T.TorusGeometry(.82,.06,8,32,Math.PI),dark());rim.rotation.x=Math.PI/2;rim.rotateZ(Math.PI);rim.position.y=y+.76;g.add(rim);}
  const drops=[];for(let i=0;i<9;i++){const m=new T.Mesh(new T.SphereGeometry(.11,14,10),phys(0x58b8ff,{roughness:.1,clearcoat:1,emissive:0x0a3a66}));m.userData.o=i/9;m.userData.x=Math.sin(i*2.4)*.35;m.userData.z=-.25+Math.cos(i*1.7)*.2;g.add(m);drops.push(m);}
  g.userData.tick=t=>drops.forEach(m=>{const u=(t*.16+m.userData.o)%1;m.position.set(m.userData.x,-2.3+u*4.6,m.userData.z);});
  g.userData.cuts=[];g.userData.cam=[0,2.6,10.5];g.userData.ry=.15;return g;}

/* ---------- 구성 단계: 동물 ---------- */
export function buildTissueA(){const g=new T.Group(),r=rng(4),cg=roundedBox(.66,1.6,.66,.1,6),n=7*3,cm=new T.InstancedMesh(cg,phys(0xffffff,{roughness:.5}),n),d=new T.Object3D(),c=new T.Color();let k=0;
  const vg=new T.CapsuleGeometry(.03,.22,3,6),vm=new T.InstancedMesh(vg,phys(0xe59a82,{roughness:.5}),n*25);let v=0;
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){const x=-2.1+i*.7,z=-.7+j*.7,h=1+r()*.08;d.position.set(x,0,z);d.rotation.set(0,0,0);d.scale.set(1,h,1);d.updateMatrix();cm.setMatrixAt(k,d.matrix);c.setHSL(.035+r()*.02,.62,.68+r()*.06);cm.setColorAt(k++,c);
    for(let a=0;a<5;a++)for(let b=0;b<5;b++){d.position.set(x-.24+a*.12,.8*h+.12,z-.24+b*.12);d.scale.set(1,1,1);d.updateMatrix();vm.setMatrixAt(v++,d.matrix);}}
  cm.castShadow=cm.receiveShadow=true;g.add(cm,vm);g.userData.cuts=[];g.userData.cam=[0,4.4,7.2];return g;}
function gutCurve(){const p=[];for(let i=0;i<=16;i++){p.push([-2.6+i*.325,.55*Math.sin(i*1.25),.8*Math.sin(i*.95+1)]);}return p;}
export function buildOrganA(){const g=new T.Group();const m=new T.Mesh(tube(gutCurve(),.44,160,24),phys(0xe8998d,{side:T.DoubleSide,roughness:.45,clearcoat:.5,bumpMap:bumpTex('grain',9),bumpScale:.4}));m.castShadow=m.receiveShadow=true;g.add(m);
  g.userData.cuts=[];g.userData.cam=[0,3.6,7.6];return g;}
function digestive(g,s=1){const pink=()=>phys(0xe8998d,{roughness:.45,clearcoat:.5}),dk=()=>phys(0xc97680,{roughness:.5,clearcoat:.4});
  const add=(geo,mat)=>{const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  add(tube([[0,2.5,0],[0,1.8,0],[.05,1.25,0],[.25,1.0,0]],.1,24,10),pink());
  const st=add(wobble(new T.IcosahedronGeometry(.5,20),.03,2,2),phys(0xeaa07a,{roughness:.45,clearcoat:.5}));st.scale.set(1.25,.85,.8);st.position.set(.5,.75,0);st.rotation.z=-.5;
  const pts=[[.2,.35,.1]];for(let row=0;row<5;row++){const y=.1-row*.24,dir=row%2?1:-1;pts.push([dir*.55,y,.12],[dir*-.55,y-.12,.12]);}pts.push([-.75,-1.05,.05]);
  add(tube(pts,.13,140,12),pink());
  add(tube([[-.75,-1.05,.05],[-.95,-.6,0],[-.95,.2,0],[-.6,.45,-.05],[.6,.45,-.05],[.95,.2,0],[.95,-.7,0],[.5,-1.25,0],[0,-1.45,0],[0,-1.8,0]],.2,120,14),dk());
  return g;}
export function buildSystemA(){const g=digestive(new T.Group());g.position.y=-.3;g.userData.cuts=[];g.userData.cam=[0,1.8,8.4];g.userData.ry=.15;return g;}
export function buildBodyA(){const g=new T.Group(),skin=()=>new T.MeshPhysicalMaterial({color:0xbcd3e6,roughness:.35,transparent:true,opacity:.5,depthWrite:false,clearcoat:.5});
  const part=(geo,p,r=[0,0,0])=>{const m=new T.Mesh(geo,skin());m.position.set(...p);m.rotation.set(...r);m.renderOrder=5;g.add(m);return m;};
  part(new T.SphereGeometry(.4,28,20),[0,2.25,0]);part(new T.CapsuleGeometry(.12,.12,4,10),[0,1.78,0]);
  part(new T.CapsuleGeometry(.5,.95,8,24),[0,.85,0]).scale.set(1,1,.62);
  [-1,1].forEach(s=>{part(new T.CapsuleGeometry(.12,.55,6,12),[s*.68,1.1,0],[0,0,s*.22]);part(new T.CapsuleGeometry(.105,.55,6,12),[s*.82,.38,0],[0,0,s*.06]);
    part(new T.CapsuleGeometry(.17,.75,6,12),[s*.24,-.55,0]);part(new T.CapsuleGeometry(.14,.75,6,12),[s*.24,-1.5,0]);part(new T.CapsuleGeometry(.11,.2,4,10),[s*.24,-2.0,.14],[Math.PI/2,0,0]);});
  const d=digestive(new T.Group());d.scale.setScalar(.4);d.position.set(0,.9,0);g.add(d);
  g.position.y=-.2;g.userData.cuts=[];g.userData.cam=[0,1.2,10];g.userData.ry=.35;return g;}

/* ---------- 구성 단계: 식물 ---------- */
function palisade(g,y,rows=2){const r=rng(8),cg=roundedBox(.5,1.5,.5,.1,6),n=8*rows,cm=new T.InstancedMesh(cg,phys(0xffffff,{roughness:.5,clearcoat:.3}),n),d=new T.Object3D(),c=new T.Color();let k=0;
  const sg=new T.SphereGeometry(.06,8,6).scale(1.3,.7,1),sm=new T.InstancedMesh(sg,phys(COL.chl,{roughness:.5}),n*14);let s=0;
  for(let i=0;i<8;i++)for(let j=0;j<rows;j++){const x=-1.9+i*.54,z=-.27*(rows-1)+j*.54;d.position.set(x,y,z);d.rotation.set(0,0,0);d.scale.set(1,1,1);d.updateMatrix();cm.setMatrixAt(k,d.matrix);c.setHSL(.27+r()*.03,.5,.6+r()*.06);cm.setColorAt(k++,c);
    for(let a=0;a<14;a++){const side=a%4,u=(r()-.5)*.36,vv=(r()-.5)*1.25;d.position.set(x+(side===0?.25:side===1?-.25:u),y+vv,z+(side===2?.25:side===3?-.25:u));d.rotation.set(r()*3,r()*3,r()*3);d.updateMatrix();sm.setMatrixAt(s++,d.matrix);}}
  cm.castShadow=cm.receiveShadow=true;g.add(cm,sm);}
export function buildTissueP(){const g=new T.Group();palisade(g,0,3);g.userData.cuts=[];g.userData.cam=[0,4.2,7.0];return g;}
export function buildSystemP(){const g=new T.Group(),r=rng(12);palisade(g,.75,2);
  for(let i=0;i<34;i++){const m=solid(g,wobble(new T.IcosahedronGeometry(.3+r()*.08,10),.05,3,i),phys(new T.Color().setHSL(.25+r()*.03,.48,.66),{roughness:.55}),'sp');m.position.set(-1.9+r()*3.8,-.45-r()*.75,-.3+r()*.6);m.scale.set(1+r()*.3,.8+r()*.3,1);}
  g.userData.cuts=[];g.userData.cam=[0,3.4,7.4];return g;}
function leafGeom(){const s=new T.Shape();s.moveTo(0,-1.6);s.bezierCurveTo(1.35,-1.0,1.2,.9,0,1.95);s.bezierCurveTo(-1.2,.9,-1.35,-1.0,0,-1.6);
  const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:30});const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,p.getZ(i)+.18*x*x-.015*y*y);}g.computeVertexNormals();return g;}
function leaf(scale=1){const g=new T.Group();const b=new T.Mesh(leafGeom(),phys(0x3c9a3a,{roughness:.5,clearcoat:.3,side:T.DoubleSide}));b.castShadow=b.receiveShadow=true;g.add(b);
  const vein=()=>phys(0x9fd47e,{roughness:.6});const zf=(x,y)=>.18*x*x-.015*y*y+.12;g.add(new T.Mesh(tube([[0,-2.3,.02],[0,-1.6,zf(0,-1.6)],[0,0,zf(0,0)],[0,1.85,zf(0,1.85)]],.035,30,8),vein()));
  for(let i=0;i<5;i++){const y=-1.1+i*.5,w=.78*Math.sqrt(Math.max(0,1-Math.pow((y+.35)/1.75,2)));[-1,1].forEach(sd=>g.add(new T.Mesh(tube([[0,y,zf(0,y)],[sd*w*.5,y+.22,zf(w*.5,y+.22)],[sd*w,y+.36,zf(w,y+.36)]],.018,12,6),vein())));}
  g.scale.setScalar(scale);return g;}
export function buildOrganP(){const g=new T.Group(),l=leaf(1.25);l.rotation.set(-1.15,0,.25);g.add(l);g.userData.cuts=[];g.userData.cam=[0,3.6,7.4];return g;}
export function buildBodyP(){const g=new T.Group();const stem=new T.Mesh(tube([[0,-2.2,0],[.05,-1,.05],[-.05,.2,0],[.05,1.3,.05],[0,2.0,0]],.07,40,10),phys(0x6b7f3a,{roughness:.7}));stem.castShadow=true;g.add(stem);
  [[-1.5,.9,0],[-1.0,-2.2,1],[-.4,1.6,2],[.2,-1.4,3],[.8,.4,4],[1.3,-2.6,5]].forEach(a=>{const l=leaf(.34);l.position.set(Math.cos(a[1])*.45,a[0],Math.sin(a[1])*.45);l.rotation.set(-1.0,a[1]+Math.PI/2,0);l.rotation.order='YXZ';g.add(l);});
  const fl=new T.Group();for(let i=0;i<5;i++){const p=new T.Mesh(new T.SphereGeometry(1,20,14).scale(.5,.05,.36),phys(0xe98bc6,{roughness:.5,side:T.DoubleSide}));const a=i/5*Math.PI*2;p.position.set(Math.cos(a)*.42,.08,Math.sin(a)*.42);p.rotation.set(0,-a,.35);p.rotation.order='YZX';p.castShadow=true;fl.add(p);}
  fl.add(new T.Mesh(new T.SphereGeometry(.18,16,12).scale(1,.4,1),phys(0x9b1c4a,{roughness:.6})));const sta=new T.Mesh(new T.CylinderGeometry(.035,.05,.5,10),phys(0xf4d35e,{roughness:.6}));sta.position.y=.28;fl.add(sta);
  fl.position.set(0,2.1,0);fl.rotation.set(.5,0,.2);g.add(fl);
  const pot=new T.Mesh(new T.CylinderGeometry(.6,.45,.6,24),phys(0xb5683c,{roughness:.8}));pot.position.y=-2.5;pot.castShadow=pot.receiveShadow=true;g.add(pot);
  g.position.y=-.1;g.userData.cuts=[];g.userData.cam=[0,2.2,11.5];return g;}

export const MODELS={animal:buildAnimal,plant:buildPlant,rbc:buildRBC,neuron:buildNeuron,gut:buildGut,xylem:buildXylem,tissueA:buildTissueA,organA:buildOrganA,systemA:buildSystemA,bodyA:buildBodyA,tissueP:buildTissueP,systemP:buildSystemP,organP:buildOrganP,bodyP:buildBodyP};

/* ---------- 무대 ---------- */
export function mount(el,opts={}){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,stencil:true,preserveDrawingBuffer:!!opts.preserve});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,opts.maxDpr||1.75));renderer.localClippingEnabled=true;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.78;renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const c=renderer.domElement;c.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';el.appendChild(c);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60);
  const env=new T.Scene();env.background=new T.Color(0x20262c);
  const panel=(col,i,p,s)=>{const m=new T.Mesh(new T.BoxGeometry(...s),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(i)}));m.position.set(...p);env.add(m);};
  panel(0xffffff,3.4,[0,8,2],[8,.2,8]);panel(0xfff1dd,2.0,[-8,3,4],[.2,6,6]);panel(0xd8ecff,1.6,[8,2,-2],[.2,6,6]);panel(0xffffff,1,[0,2,9],[8,5,.2]);
  scene.environment=new T.PMREMGenerator(renderer).fromScene(env,.04).texture;
  const key=new T.DirectionalLight(0xfff6ea,2.6);key.position.set(-3.5,8,4.5);key.castShadow=true;key.shadow.mapSize.set(opts.shadow||1536,opts.shadow||1536);
  Object.assign(key.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:1,far:22});key.shadow.bias=-.0006;key.shadow.radius=6;scene.add(key);
  scene.add(new T.HemisphereLight(0xffffff,0x554433,.35));
  const st={group:null,kind:null,drag:false,auto:true,ry:.5,rx:0,active:false,sel:null,t:0,onPick:null};
  function dispose(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{['map','bumpMap'].forEach(k=>m[k]&&m[k].dispose());m.dispose();});}});}
  function show(kind){if(st.kind===kind&&st.group)return;if(st.group){scene.remove(st.group);dispose(st.group);}
    const g=(MODELS[kind]||buildAnimal)();st.group=g;st.kind=kind;st.sel=null;st.ry=g.userData.ry??.5;st.rx=0;scene.add(g);
    const cp=g.userData.cam||[0,5.5,7.1],lk=g.userData.look||[0,-.05,0];cam.position.set(...cp);cam.lookAt(...lk);g.userData.baseY=g.position.y;}
  function size(){const w=el.clientWidth||1,h=el.clientHeight||1;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1?40:30;cam.updateProjectionMatrix();}
  let px,py,moved=0;const ray=new T.Raycaster(),v2=new T.Vector2();
  c.addEventListener('pointerdown',e=>{st.drag=true;moved=0;px=e.clientX;py=e.clientY;try{c.setPointerCapture(e.pointerId);}catch(_){}});
  c.addEventListener('pointermove',e=>{if(!st.drag)return;const dx=e.clientX-px,dy=e.clientY-py;moved+=Math.abs(dx)+Math.abs(dy);st.ry+=dx*.008;st.rx=T.MathUtils.clamp(st.rx+dy*.006,-.5,.65);px=e.clientX;py=e.clientY;});
  c.addEventListener('pointerup',e=>{st.drag=false;if(moved>8||!st.onPick||!st.group)return;const r=c.getBoundingClientRect();
    v2.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(v2,cam);
    const hits=ray.intersectObjects(st.group.children,true).filter(h=>{const o=h.object;if(!o.userData.part||!o.material||o.material.colorWrite===false)return false;
      const cp=o.material.clippingPlanes;return !(cp&&cp.some(p=>p.distanceToPoint(h.point)<0));});
    let part=hits.length?hits[0].object.userData.part:null,dist=hits.length?hits[0].distance:1e9;const hp=new T.Vector3();
    st.group.userData.cuts.forEach(k=>{if(!k.pick||!ray.ray.intersectPlane(k.world,hp))return;const d=hp.distanceTo(ray.ray.origin);if(d>=dist-.005)return;
      const lp=st.group.worldToLocal(hp.clone()),p2=k.pick(lp);if(p2){part=p2;dist=d;}});
    if(part)st.onPick(part);});
  function draw(dt){const g=st.group;if(!g)return;st.t+=dt;if(st.auto&&!st.drag)st.ry+=.0022;g.rotation.set(st.rx,st.ry,0);if(g.userData.tick)g.userData.tick(st.t);g.updateMatrixWorld(true);
    g.userData.cuts.forEach(k=>k.world.copy(k.local).applyMatrix4(g.matrixWorld));
    const pulse=.35+.3*Math.sin(st.t*6);g.traverse(o=>{if(o.material&&o.material.emissive&&o.userData.part&&!o.userData.keepEm){const on=st.sel&&o.userData.part===st.sel;o.material.emissive.setHex(on?0xffffff:0);o.material.emissiveIntensity=on?pulse*.22:0;}});
    renderer.render(scene,cam);}
  let last=0;function frame(now){if(!st.active)return;requestAnimationFrame(frame);const dt=Math.max(0,Math.min(.05,(now-last)/1000||.016));last=now;draw(dt);}
  addEventListener('resize',size);
  return{show,size,draw,st,el:c,stop(){st.active=false;},start(){size();if(!st.active){st.active=true;last=performance.now();requestAnimationFrame(frame);}}};}
