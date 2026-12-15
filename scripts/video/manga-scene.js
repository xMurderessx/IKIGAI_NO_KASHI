import * as THREE from 'three';
// Escena original para renderizar a MP4. Three.js nunca forma parte de la tienda.
const W=Number(new URLSearchParams(location.search).get('width'))||1280,H=Number(new URLSearchParams(location.search).get('height'))||720;
const mobile=W<H,TAU=Math.PI*2,renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(W,H);renderer.setPixelRatio(1);renderer.setClearColor(0x000000);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;document.body.append(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,W/H,.1,80);camera.position.z=12;
scene.fog=new THREE.FogExp2(0x000000,.037);scene.add(new THREE.AmbientLight(0xe8ded4,1.15));
const key=new THREE.DirectionalLight(0xffefdf,2.0);key.position.set(-5,7,9);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-12;key.shadow.camera.right=12;key.shadow.camera.top=12;key.shadow.camera.bottom=-12;key.shadow.bias=-.002;scene.add(key);
const rim=new THREE.DirectionalLight(0x8d4a4a,.45);rim.position.set(8,-2,3);scene.add(rim);
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function inkPage(seed){
 const c=document.createElement('canvas');c.width=512;c.height=736;const x=c.getContext('2d'),rand=rng(9721+seed*17);
 x.fillStyle='#d9d1c3';x.fillRect(0,0,512,736);
 // Fibras y trama impresas; dibujo propio, sin portadas ni personajes ajenos.
 for(let i=0;i<12000;i++){x.fillStyle=rand()>.5?'#ffffff0a':'#0000000a';x.fillRect(rand()*512,rand()*736,1,1)}
 const line=(points,color='#22201f',width=2)=>{x.strokeStyle=color;x.lineWidth=width;x.beginPath();points.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()};
 const panels=seed%2?[[24,26,464,255],[24,298,215,195],[256,298,232,195],[24,510,464,200]]:[[24,26,464,350],[24,394,226,316],[267,394,221,316]];
 panels.forEach(([px,py,pw,ph],panel)=>{
  x.save();x.beginPath();x.rect(px,py,pw,ph);x.clip();x.fillStyle='#cec8bd';x.fillRect(px,py,pw,ph);
  const horizon=py+ph*.68;
  // Monte, nubes grabadas y laderas con tinta.
  x.fillStyle='#817f79';x.beginPath();x.moveTo(px,horizon);x.lineTo(px+pw*.52,py+ph*.16);x.lineTo(px+pw,horizon);x.fill();
  line([[px+pw*.35,py+ph*.4],[px+pw*.52,py+ph*.16],[px+pw*.65,py+ph*.42]],'#ddd7ca',5);
  for(let j=0;j<34;j++){const y=py+rand()*ph*.55;line([[px+rand()*pw,y],[px+rand()*pw,y+2]],'#38363333',.8)}
  for(let j=0;j<48;j++){const y=horizon+j*ph*.009;line([[px+rand()*pw*.15,y],[px+pw-rand()*pw*.25,y+rand()*4]],'#45423d55',.8)}
  if((seed+panel)%3===0){
   // Torii, postes, travesaños curvos y sendero en perspectiva.
   const cx=px+pw*.52,top=py+ph*.3;
   line([[cx-pw*.2,horizon+ph*.15],[cx-pw*.18,top],[cx+pw*.19,top],[cx+pw*.22,horizon+ph*.15]],'#211e1e',6);
   line([[cx-pw*.31,top-8],[cx-pw*.22,top],[cx+pw*.23,top],[cx+pw*.32,top-8]],'#4c1719',8);
   line([[cx-pw*.25,top+ph*.12],[cx+pw*.26,top+ph*.12]],'#282322',5);
   line([[cx-pw*.05,horizon],[cx-pw*.3,py+ph],[cx+pw*.3,py+ph],[cx+pw*.05,horizon]],'#5b5750',2);
  }else{
   // Pagoda japonesa, cinco cubiertas con aleros y entramado de madera.
   const cx=px+pw*.5;
   for(let floor=0;floor<5;floor++){
    const y=py+ph*.21+floor*ph*.12,half=pw*(.08+floor*.035);
    x.fillStyle='#46433f';x.fillRect(cx-half*.65,y,half*1.3,ph*.12);
    x.fillStyle='#252323';x.beginPath();x.moveTo(cx-half*1.25,y+4);x.quadraticCurveTo(cx-half*.6,y+9,cx,y-ph*.08);x.quadraticCurveTo(cx+half*.6,y+9,cx+half*1.25,y+4);x.closePath();x.fill();
    for(let k=-2;k<=2;k++)line([[cx+k*half*.2,y+4],[cx+k*half*.2,y+ph*.11]],'#ccc3b0',1);
    line([[cx-half*.7,y+ph*.09],[cx+half*.7,y+ph*.09]],'#171616',2);
   }
   line([[cx,py+ph*.06],[cx,py+ph*.2]],'#252323',2);
  }
  // Ramas, manchas de tinta, hojas y matices burdeos discretos.
  for(const side of [-1,1]){
   const sx=side<0?px:px+pw;
   line([[sx,py+ph*.75],[sx-side*pw*.13,py+ph*.35],[sx-side*pw*.4,py+ph*.12]],'#302a28',3);
   for(let j=0;j<36;j++){const a=sx-side*rand()*pw*.35,b=py+rand()*ph*.45;x.fillStyle=j%8===0?'#67363699':'#272525aa';x.beginPath();x.ellipse(a,b,2+rand()*6,2+rand()*3,rand()*3,0,TAU);x.fill()}
  }
  for(let j=0;j<14;j++)line([[px+pw*.02,py+ph*.92-j*2],[px+pw*(.2+rand()*.14),py+ph*.92-j*2]],'#252525',.7);
  x.restore();x.strokeStyle='#211f1e';x.lineWidth=3;x.strokeRect(px,py,pw,ph);
 });
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
}
const textures=Array.from({length:6},(_,i)=>inkPage(i)),sheets=[];
for(let i=0;i<18;i++){
 const side=i%2?-1:1,near=i<10,depth=near?(i%3)*.5:-3-(i%4)*.7;
 const width=mobile?(near?1.45:1.05):(near?2.4:1.5),height=width*1.4375;
 const geometry=new THREE.PlaneGeometry(width,height,32,40),rest=geometry.attributes.position.array.slice();
 const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:textures[i%6],side:THREE.DoubleSide,roughness:.94,metalness:0,color:0xc8bfb1}));
 mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 sheets.push({mesh,rest,side,width,height,depth,phase:i*2.399963,turn:i%5===0?1:0,baseX:side*(mobile?(near?2.15:1.5):(near?5.7:3.3)),baseY:((i>>1)%5-2)*(mobile?2.5:1.9),speed:i%4===0?2:1});
}
const particles=[];
for(let i=0;i<55;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.012+(i%4)*.006,5,4),new THREE.MeshBasicMaterial({color:i%5===0?0x780606:0x77706a}));scene.add(dot);particles.push(dot)}
function render(seconds){
 const angle=TAU*((seconds%12+12)%12)/12;
 camera.position.set(.11*Math.sin(angle),.07*Math.sin(angle*2),12+.1*Math.cos(angle));camera.lookAt(0,0,-1);
 sheets.forEach((p,i)=>{
  const a=angle*p.speed+p.phase;
  p.mesh.position.set(p.baseX+Math.cos(a)*p.side*(mobile?.48:.95),p.baseY+Math.sin(a)*(mobile?1.35:1.45),p.depth+.7*Math.sin(a+p.phase));
  p.mesh.rotation.set(.15*Math.sin(a+.7),p.turn*a+.30*Math.sin(a+1.5),p.side*.24+.25*Math.sin(a+p.phase));
  const attr=p.mesh.geometry.attributes.position;
  for(let j=0;j<attr.count;j++){const u=p.rest[j*3]/p.width,v=p.rest[j*3+1]/p.height;attr.setZ(j,.23*Math.sin(u*Math.PI*1.8+a)+.13*Math.sin(v*Math.PI*2-a)*u+.13*u*u*Math.cos(a+v*3))}
  attr.needsUpdate=true;p.mesh.geometry.computeVertexNormals();
 });
 particles.forEach((p,i)=>{const a=angle*(i%3?1:2)+i*1.7;p.position.set(Math.cos(a)*(mobile?2.7:6.5),Math.sin(a+i)*5,-1-Math.sin(a)*3);p.scale.setScalar(.7+.3*Math.sin(a+i))});
 renderer.render(scene,camera);
}
window.renderManga=render;window.mangaCanvas=renderer.domElement;
window.mangaGeometry=()=>sheets.map(p=>({position:p.mesh.position.toArray(),rotation:p.mesh.rotation.toArray().slice(0,3)}));
render(0);window.mangaReady=true;
