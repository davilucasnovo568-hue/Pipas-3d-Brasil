import * as THREE from 'three';

const $ = id => document.getElementById(id);
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fc2df);
scene.fog = new THREE.Fog(0x8fc2df, 95, 310);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 600);
camera.position.set(0, 5, 13);

scene.add(new THREE.HemisphereLight(0xd8efff,0x5b594b,2.0));
const sun = new THREE.DirectionalLight(0xffe2b2,3.0); sun.position.set(-35,65,25); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);

const mat = (color, rough=.9) => new THREE.MeshStandardMaterial({color,roughness:rough});
const groundMat=mat(0x647b54), roadMat=mat(0x4b4e50), concrete=mat(0xb8aa94), roofMat=mat(0x8a5540), wallMats=[mat(0xc8a27b),mat(0xb7b4a3),mat(0xd0b98e),mat(0x9b8f83),mat(0x87a19c)];
const world=new THREE.Group();scene.add(world);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(420,420),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;world.add(ground);

function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function makeHouse(x,z,w=7,d=6,h=4, color=null){
 const g=new THREE.Group();g.position.set(x,0,z);world.add(g);
 const wall=box(g,w,h,d,color||wallMats[Math.floor(Math.random()*wallMats.length)],0,h/2,0);
 const roof=box(g,w+0.35,.35,d+0.35,roofMat,0,h+.16,0);
 // rooftop water tank, parapet and simple doors/windows
 box(g,.95,1.2,.95,mat(0x4b5961),w*.26,h+.9,-d*.2);
 box(g,.95,1.9,.12,mat(0x60412f),-w*.18,.95,d/2+.07);
 for(let i=-1;i<=1;i++) box(g,.8,.85,.12,mat(0x5a8291),i*w*.22,2.5,d/2+.075);
 // rooftop parapet segments
 box(g,w,.45,.22,concrete,0,h+.42,-d/2);
 box(g,.22,.45,d,concrete,-w/2,h+.42,0);box(g,.22,.45,d,concrete,w/2,h+.42,0);
 return g;
}
// winding road and footpaths
box(world,15,.12,260,roadMat,0,0,-12);
box(world,260,.12,12,roadMat,0,0,-12);
for(let i=0;i<11;i++){let x=-43+i*8;makeHouse(x,-36+(i%2)*5,6,7,3.4+Math.random()*2);}
for(let i=0;i<10;i++){let x=-40+i*9;makeHouse(x,16+(i%3)*2,6.5,7,3.5+Math.random()*2);}
for(let i=0;i<12;i++){let z=-78+i*13;makeHouse(-29,z,6,7,4);makeHouse(29,z,6,7,4.5);}
for(let i=0;i<24;i++){const x=(Math.random()-.5)*100,z=-90+Math.random()*35;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2.8,7),mat(0x61452f));trunk.position.set(x,1.3,z);world.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.8,8,7),mat(0x426d45));crown.position.set(x,3.3,z);crown.castShadow=true;world.add(crown);}
for(let i=0;i<8;i++){let x=-70+i*20;let hill=new THREE.Mesh(new THREE.ConeGeometry(18+Math.random()*13,25+Math.random()*20,7),mat([0x536f4d,0x637a51,0x6e7652][i%3]));hill.position.set(x,10,-125-Math.random()*18);hill.scale.z=1.5;world.add(hill);}
for(let z=-80;z<70;z+=22){box(world,.16,8,.16,mat(0x494a49),-9,4,z);box(world,2.8,.15,.15,mat(0x34383b),-9,7.4,z);}
const pitch=box(world,22,.14,13,mat(0x3f7748),48,.02,-24);pitch.rotation.y=.05;
for(let i=0;i<4;i++){box(world,1.2,2.4,.18,mat(0xe8e2cf),48+(i%2?10:-10),1.2,-30+(i<2?0:12));}

const kiteGroup=new THREE.Group();scene.add(kiteGroup);
const kiteMat=new THREE.MeshStandardMaterial({color:0xe23b36,side:THREE.DoubleSide,roughness:.65});
const kiteGeo=new THREE.BufferGeometry();
const verts=new Float32Array([0,0,0,-1.3,-1.8,0,0,-2.25,0,1.3,-1.8,0,0,0,0]);
kiteGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
kiteGeo.setIndex([0,1,2,0,2,3]);kiteGeo.computeVertexNormals();
const kiteMesh=new THREE.Mesh(kiteGeo,kiteMat);kiteMesh.castShadow=true;kiteGroup.add(kiteMesh);
const kiteRibs=new THREE.Group();kiteGroup.add(kiteRibs);
const ribMat=new THREE.MeshStandardMaterial({color:0xf4e6c7});
function stick(a,b,r=.025){const dir=new THREE.Vector3().subVectors(b,a);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,dir.length(),6),ribMat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());kiteRibs.add(m);}
stick(new THREE.Vector3(0,0,.025),new THREE.Vector3(0,-2.2,.025),.035);
stick(new THREE.Vector3(-1.3,-1.8,.025),new THREE.Vector3(1.3,-1.8,.025),.025);
const tail=new THREE.Group();kiteGroup.add(tail);
for(let i=0;i<9;i++){const ribbon=new THREE.Mesh(new THREE.PlaneGeometry(.23,.62),new THREE.MeshStandardMaterial({color:[0xffcf4a,0x46b4dc,0xf4f0df][i%3],side:THREE.DoubleSide}));ribbon.position.set(Math.sin(i*.8)*.12,-2.45-i*.55,0);ribbon.rotation.z=Math.sin(i)*.12;tail.add(ribbon);}
const lineMat=new THREE.LineBasicMaterial({color:0xf4e7d1,transparent:true,opacity:.88});
let lineGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,4,0)]);
const kiteLine=new THREE.Line(lineGeo,lineMat);scene.add(kiteLine);

const player=new THREE.Group();scene.add(player);player.position.set(0,0,8);
// first-person stylized forearm + hand, visible when camera mode is first person
const armMat=mat(0x9b6547), sleeveMat=mat(0x263c50), skinMat=mat(0xb77d5b);
const arm=new THREE.Group();camera.add(arm);arm.position.set(.62,-.55,-1.15);
const sleeve=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.48,10),sleeveMat);sleeve.rotation.z=-.65;sleeve.position.set(-.1,-.12,0);arm.add(sleeve);
const forearm=new THREE.Mesh(new THREE.CylinderGeometry(.075,.105,.43,10),skinMat);forearm.rotation.z=-.62;forearm.position.set(.08,.13,0);arm.add(forearm);
const hand=new THREE.Mesh(new THREE.SphereGeometry(.14,12,10),skinMat);hand.position.set(.25,.29,0);hand.scale.set(1.1,.8,.8);arm.add(hand);
for(let i=0;i<4;i++){let finger=new THREE.Mesh(new THREE.CapsuleGeometry(.035,.13,3,6),skinMat);finger.position.set(.34+i*.025,.18-i*.055,.07-i*.045);finger.rotation.z=-.6;arm.add(finger);}
arm.visible=false;

const state={playing:false,paused:false,firstPerson:false,yaw:0,pitch:.1,lineYards:38,height:20,wind:12,xp:save.xp||0,coins:save.coins??250,flightTime:0,duelScore:0,reuScore:0};
const defaults={
 kites:[{id:'classica',name:'Pipa Clássica',size:1,tail:1,force:1,color:'#e23b36',price:0,desc:'Equilibrada para aprender.'},{id:'estrela',name:'Estrela Neon',size:1.25,tail:1.35,force:1.2,color:'#ffbd35',price:180,desc:'Maior e com rabiola longa.'},{id:'diamante',name:'Diamante Azul',size:.82,tail:.8,force:1.5,color:'#28a9d4',price:260,desc:'Compacta e ágil.'},{id:'gigante',name:'Gigante do Morro',size:1.65,tail:1.5,force:1.35,color:'#8d61d8',price:420,desc:'Grande, exige mais controle.'}],
 lines:[{id:'algodao',name:'Algodão',grade:'Classe branca',color:'#e9e2d4',strength:1,price:0,desc:'Linha de treino, desempenho arcade baixo.'},{id:'azul',name:'Linha Azul',grade:'Classe azul',color:'#3698e8',strength:1.3,price:120,desc:'Equilíbrio entre controle e resistência.'},{id:'vermelha',name:'Linha Rubi',grade:'Classe vermelha',color:'#ed4b50',strength:1.65,price:240,desc:'Classe avançada do modo arcade.'},{id:'dourada',name:'Linha Dourada',grade:'Classe dourada',color:'#f2bd45',strength:2,price:390,desc:'Linha premium de competição virtual.'}],
 reels:[{id:'plastico',name:'Carretilha Plástica',style:'Colorida • básica',price:0,capacity:100,desc:'Leve e econômica.'},{id:'madeira',name:'Carretinha de Madeira',style:'Madeira • clássica',price:150,capacity:180,desc:'Visual tradicional e boa capacidade.'},{id:'decorada',name:'Carretinha Decorada',style:'Grande • desenhos',price:320,capacity:300,desc:'Grande, com arte exclusiva e contador ampliado.'}],
 tails:[{id:'arco',name:'Arco-íris',color:'#f2c94c',price:0},{id:'azultail',name:'Azul',color:'#3698e8',price:50},{id:'pinktail',name:'Rosa',color:'#ec73b7',price:50},{id:'verde',name:'Verde',color:'#54bd75',price:50}]
};
let save={ownedKites:['classica'],ownedLines:['algodao'],ownedReels:['plastico'],ownedTails:['arco'],kite:'classica',line:'algodao',reel:'plastico',tail:'arco',coins:250,xp:0};
try{const s=JSON.parse(localStorage.getItem('pipa3d-save'));if(s)save={...save,...s};}catch{}
function persist(){save.coins=state.coins;save.xp=state.xp;localStorage.setItem('pipa3d-save',JSON.stringify(save));}
function current(arr,id){return arr.find(x=>x.id===id)||arr[0];}
function toast(t){const el=$('toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,2100);}
function setKite(){const k=current(defaults.kites,save.kite);kiteMat.color.set(k.color);kiteGroup.scale.setScalar(k.size);tail.scale.y=k.tail;lineMat.color.set(current(defaults.lines,save.line).color);$('equippedName').textContent=k.name;}
setKite();

function showPanel(which){
 $('panel').classList.remove('hidden');const c=$('panelContent');
 if(which==='shop'){
 c.innerHTML=`<div class="eyebrow">MERCADO DO BAIRRO</div><h2>LOJA DE EQUIPAMENTOS</h2><p>Compre equipamentos e personalize seu voo. Os atributos são balanceados para um sistema arcade fictício.</p><div class="shop-grid" id="shopGrid"></div>`;
 const grid=$('shopGrid');
 const sections=[['🪁 PIPAS',defaults.kites,'ownedKites','kite'],['〰️ LINHAS',defaults.lines,'ownedLines','line'],['🎛️ CARRETINHAS',defaults.reels,'ownedReels','reel'],['🎀 RABIOLAS',defaults.tails,'ownedTails','tail']];
 sections.forEach(([label,arr,owned,key])=>{arr.forEach(it=>{const own=save[owned].includes(it.id);const active=save[key]===it.id;const card=document.createElement('article');card.className='item-card';card.innerHTML=`<div class="tag">${label}</div><h3>${it.name}</h3><p>${it.desc||it.style||it.grade||'Cor especial para sua pipa.'}<br>${it.grade||it.style||''}</p><b>${it.price?`◈ ${it.price}`:'GRÁTIS'}</b><br><br><button ${active?'disabled':''}>${active?'EQUIPADO':own?'EQUIPAR':'COMPRAR'}</button>`;card.querySelector('button').onclick=()=>{if(!own){if(state.coins<it.price){toast('Moedas insuficientes!');return;}state.coins-=it.price;save[owned].push(it.id);toast('Item comprado!');}save[key]=it.id;setKite();persist();showPanel('shop');};grid.append(card);});});
 }else if(which==='inventory'){
 c.innerHTML=`<div class="eyebrow">SEUS EQUIPAMENTOS</div><h2>INVENTÁRIO</h2><div class="inventory-list" id="inventoryList"></div>`;
 const list=$('inventoryList');
 [['Pipas',defaults.kites,'ownedKites','kite'],['Linhas',defaults.lines,'ownedLines','line'],['Carretinhas',defaults.reels,'ownedReels','reel'],['Cores de rabiola',defaults.tails,'ownedTails','tail']].forEach(([label,arr,owned,key])=>{const h=document.createElement('h3');h.textContent=label;list.append(h);arr.filter(x=>save[owned].includes(x.id)).forEach(it=>{const row=document.createElement('div');row.className='inventory-row';row.innerHTML=`<div><b>${it.name}</b><small>${it.desc||it.grade||it.style||'Item desbloqueado'}</small></div><button class="secondary">${save[key]===it.id?'EQUIPADO':'EQUIPAR'}</button>`;row.querySelector('button').onclick=()=>{save[key]=it.id;setKite();persist();showPanel('inventory');};list.append(row);});});
 }else if(which==='garage'){
 c.innerHTML=`<div class="eyebrow">SEU EQUIPAMENTO</div><h2>GARAGEM</h2><div class="shop-grid"><article class="item-card"><div class="item-icon">🪁</div><h3>${current(defaults.kites,save.kite).name}</h3><p>Pipa equipada • tamanho ${current(defaults.kites,save.kite).size.toFixed(2)}x • força arcade ${current(defaults.kites,save.kite).force.toFixed(1)}</p></article><article class="item-card"><div class="item-icon">〰️</div><h3>${current(defaults.lines,save.line).name}</h3><p>${current(defaults.lines,save.line).grade} • classe de desempenho ${current(defaults.lines,save.line).strength.toFixed(1)}</p></article><article class="item-card"><div class="item-icon">🎛️</div><h3>${current(defaults.reels,save.reel).name}</h3><p>${current(defaults.reels,save.reel).capacity} jardas de capacidade visual.</p></article><article class="item-card"><div class="item-icon">🎀</div><h3>${current(defaults.tails,save.tail).name}</h3><p>Cor da rabiola equipada.</p></article></div><br><button class="primary" id="garageShop">ABRIR LOJA</button>`;
 $('garageShop').onclick=()=>showPanel('shop');
 }else{
 c.innerHTML=`<div class="eyebrow">PREFERÊNCIAS</div><h2>CONFIGURAÇÕES</h2><p>O protótipo usa gráficos 3D no navegador. Em celulares mais simples, reduza a qualidade do navegador ou feche outras abas.</p><button class="secondary" id="resetSave">REINICIAR PROGRESSO</button>`;
 $('resetSave').onclick=()=>{if(confirm('Apagar seu progresso salvo neste navegador?')){localStorage.removeItem('pipa3d-save');location.reload();}};
 }
}
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>showPanel(b.dataset.panel));
$('closePanel').onclick=()=>$('panel').classList.add('hidden');
$('playBtn').onclick=()=>{ $('mainMenu').classList.add('hidden');$('gameUI').classList.remove('hidden');state.playing=true;toast('Boa sessão! O céu está aberto.'); };
$('pauseBtn').onclick=()=>{state.paused=true;$('pauseOverlay').classList.remove('hidden');};
$('resumeBtn').onclick=()=>{state.paused=false;$('pauseOverlay').classList.add('hidden');};
$('exitBtn').onclick=()=>{state.paused=false;state.playing=false;$('pauseOverlay').classList.add('hidden');$('gameUI').classList.add('hidden');$('mainMenu').classList.remove('hidden');};
$('reelOut').onclick=()=>{state.lineYards=Math.min(current(defaults.reels,save.reel).capacity,state.lineYards+2);toast('Linha liberada');};
$('reelIn').onclick=()=>{state.lineYards=Math.max(5,state.lineYards-2);toast('Linha recolhida');};
$('kiteUp').onclick=()=>{state.height=Math.min(95,state.height+3);state.xp+=1;persist();};
$('firstPersonBtn').onclick=()=>{state.firstPerson=!state.firstPerson;arm.visible=state.firstPerson;toast(state.firstPerson?'Visão em primeira pessoa':'Visão de acompanhamento');};
$('duelBtn').onclick=()=>openMini('duel');
$('reuBtn').onclick=()=>openMini('reu');

let miniMode='duel',markerPos=0,markerDir=1,miniRunning=false,miniTimer=null;
function openMini(mode){miniMode=mode;state.paused=true;$('minigame').classList.remove('hidden');$('miniEyebrow').textContent=mode==='duel'?'DISPUTA ARCADE':'DESAFIO RÉU';$('miniTitle').textContent=mode==='duel'?'Duelo amistoso de pipas':'Desafio de precisão';$('miniText').textContent=mode==='duel'?'Aperte ATIVAR quando o marcador passar pela faixa central. É uma disputa virtual por pontos, sem simular materiais ou técnicas reais de corte.':'Controle o tempo do lançamento fictício de energia e acerte a zona de pontuação. No acerto perfeito, uma pipa NPC de treino é resgatada para seu inventário.';$('miniAction').textContent=mode==='duel'?'ATIVAR PULSO':'LANÇAR RÉU ARCADE';miniRunning=true;}
$('miniClose').onclick=()=>{$('minigame').classList.add('hidden');state.paused=false;miniRunning=false;};
$('miniAction').onclick=()=>{if(!miniRunning)return;const score=1-Math.min(1,Math.abs(markerPos-50)/50);if(score>.78){if(miniMode==='duel'){state.duelScore+=1;state.coins+=35;state.xp+=25;toast('Ponto no duelo! +35 moedas');}else{state.reuScore+=1;state.coins+=45;state.xp+=30;toast('Pipa de treino resgatada! +45 moedas');if(!save.ownedKites.includes('estrela'))save.ownedKites.push('estrela');}}else{toast('Quase! Tente acertar a faixa central.');}persist();updateHUD();};
$('minigame').addEventListener('transitionend',()=>{});
$('miniAction').addEventListener('click',()=>{});
$('miniClose').addEventListener('click',()=>{});
$('miniAction').addEventListener('pointerdown',()=>{});
$('miniAction').addEventListener('click',()=>{});
function animateMarker(){if(miniRunning){markerPos+=markerDir*1.25;if(markerPos>98||markerPos<1)markerDir*=-1;$('timingMarker').style.left=markerPos+'%';}requestAnimationFrame(animateMarker);}animateMarker();

let dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{if(!dragging||!state.playing||state.paused)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;state.yaw-=dx*.004;state.pitch=Math.max(-.35,Math.min(.55,state.pitch+dy*.003));});
addEventListener('keydown',e=>{if(e.key==='Escape'&&state.playing){state.paused=!state.paused;$('pauseOverlay').classList.toggle('hidden',!state.paused);}if(e.key==='ArrowUp'||e.key==='w')state.height=Math.min(95,state.height+1);if(e.key==='ArrowDown'||e.key==='s')state.height=Math.max(5,state.height-1);if(e.key==='+'||e.key==='=')state.lineYards=Math.min(current(defaults.reels,save.reel).capacity,state.lineYards+1);if(e.key==='-')state.lineYards=Math.max(5,state.lineYards-1);});

const clock=new THREE.Clock();
function updateHUD(){ $('windValue').textContent=Math.round(state.wind)+' km/h';$('heightValue').textContent=Math.round(state.height)+' m';$('lineValue').textContent=Math.round(state.lineYards)+' jardas';$('yardCounter').textContent=String(Math.round(state.lineYards)).padStart(3,'0');$('xpValue').textContent=state.xp;$('coinsValue').textContent=state.coins;$('windBar').style.width=Math.min(100,state.wind/30*100)+'%';}
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 state.wind=12+Math.sin(t*.22)*5+Math.sin(t*.61)*2;
 if(state.playing&&!state.paused){state.flightTime+=dt;kiteGroup.position.set(Math.sin(t*.32)*4,Math.max(4,state.height*.34)+Math.sin(t*1.7)*.6,-10+Math.cos(t*.27)*2);kiteGroup.rotation.set(Math.sin(t*1.3)*.12,Math.sin(t*.5)*.28,Math.sin(t*1.7)*.18);tail.rotation.z=Math.sin(t*2.7)*.09;
 if(state.flightTime>30){state.flightTime=0;state.xp+=10;state.coins+=10;persist();toast('Desafio concluído! +10 moedas');}
 }
 const target=new THREE.Vector3(0,3.2,5);
 if(state.firstPerson){camera.position.set(0,2.1,8);camera.rotation.set(state.pitch*.5,state.yaw,0);arm.visible=state.playing;}
 else{const radius=13;camera.position.set(Math.sin(state.yaw)*radius,5+state.pitch*5,8+Math.cos(state.yaw)*radius);camera.lookAt(0,3,-8);arm.visible=false;}
 const start=new THREE.Vector3(0,1.3,8);const end=kiteGroup.position.clone();const mid=start.clone().lerp(end,.5);mid.y+=1.6+Math.sin(t*3)*.3;const pts=[];for(let i=0;i<=24;i++){const a=i/24;pts.push(start.clone().lerp(mid,a).lerp(mid.clone().lerp(end,a),a));}kiteLine.geometry.dispose();kiteLine.geometry=new THREE.BufferGeometry().setFromPoints(pts);
 updateHUD();renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
$('loading').style.display='none';
