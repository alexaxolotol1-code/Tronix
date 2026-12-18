export async function launch(canvas,style={}){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
 if(!canvas.isConnected)return ()=>{};
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.4));
 const scene=new T.Scene();scene.background=new T.Color(0x91c8ed);scene.fog=new T.Fog(0x91c8ed,30,85);
 const camera=new T.PerspectiveCamera(70,16/9,.1,100);
 scene.add(new T.HemisphereLight(0xffffff,0x44556b,2));const sun=new T.DirectionalLight(0xffe7bd,1.5);sun.position.set(4,10,6);scene.add(sun);
 const geo=new T.BoxGeometry(1,1,1),ground=new T.MeshLambertMaterial({color:0x6aa76b}),platform=new T.MeshLambertMaterial({color:0xc5d3e0}),treeMat=new T.MeshLambertMaterial({color:0x378354}),trunkMat=new T.MeshLambertMaterial({color:0x795841});
 const solids=[];function block(x,y,z,w,h,d,mat){let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);scene.add(o);solids.push({x,y,z,w,h,d})}
 block(0,-.5,0,90,1,90,ground);[[0,1.2,-7,4,.6,4],[5,2.4,-12,4,.6,4],[-2,3.5,-18,4,.6,4],[-8,1.2,-10,3,.6,3],[10,1,-3,4,.6,4],[3,1.5,6,4,.6,4]].forEach(a=>block(...a,platform));
 const count=70,trees=new T.InstancedMesh(geo,treeMat,count),trunks=new T.InstancedMesh(geo,trunkMat,count),d=new T.Object3D();for(let i=0;i<count;i++){let x=Math.sin(i*7.4)*36,z=Math.cos(i*4.8)*35;if(Math.abs(x)<12&&Math.abs(z)<20)x+=x<0?-14:14;d.position.set(x,2.5,z);d.scale.set(1.6,3,1.6);d.updateMatrix();trees.setMatrixAt(i,d.matrix);d.position.set(x,1,z);d.scale.set(.35,2,.35);d.updateMatrix();trunks.setMatrixAt(i,d.matrix)}trees.instanceMatrix.needsUpdate=true;trunks.instanceMatrix.needsUpdate=true;scene.add(trees,trunks);
 const mats={skin:new T.MeshLambertMaterial({color:style.skin||'#e6b58d'}),top:new T.MeshLambertMaterial({color:style.top||'#28a6cf'}),bottom:new T.MeshLambertMaterial({color:style.bottom||'#435c9e'})};const avatar=new T.Group();scene.add(avatar);
 function part(parent,x,y,z,w,h,depth,mat){let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,depth);parent.add(m);return m}
 const head=part(avatar,0,2.75,0,.8,.75,.75,mats.skin);part(avatar,0,1.85,0,1,1.1,.55,mats.top);
 const arms=[],legs=[];for(let side of [-1,1]){let a=new T.Group();a.position.set(side*.7,2.3,0);avatar.add(a);part(a,0,-.45,0,.36,.9,.4,mats.skin);arms.push(a);let l=new T.Group();l.position.set(side*.3,1.3,0);avatar.add(l);part(l,0,-.55,0,.4,1.05,.45,mats.bottom);legs.push(l);if(style.body==='hybrid')part(a,0,-1,0,.43,.2,.43,mats.skin)}if(style.body==='human'){head.scale.set(.7,.8,.7);avatar.scale.set(.92,1,.85)}
 let pos=new T.Vector3(0,0,5),vy=0,grounded=true,yaw=0,pitch=.3,distance=7,keys=new Set(),drag=false,lastX=0,lastY=0,active=true,raf,prev=performance.now(),frames=0,lastFps=prev;
 const info=document.createElement('p');info.className='hud';info.textContent='WASD move | Space jump | Shift sprint | Drag camera | Mouse wheel zoom | Ctrl camera lock';canvas.after(info);
 const kd=e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code)},ku=e=>keys.delete(e.code),blur=()=>keys.clear();let locked=false;
 const down=e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.focus()},up=()=>drag=false,move=e=>{if(!drag)return;yaw-=(e.clientX-lastX)*.006;pitch=Math.max(-.2,Math.min(1.2,pitch+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY},wheel=e=>{e.preventDefault();distance=Math.max(3,Math.min(14,distance+Math.sign(e.deltaY)))};
 const ctrl=e=>{if(e.code==='ControlLeft'||e.code==='ControlRight'){locked=!locked;info.textContent=locked?'Camera lock ON | Drag to rotate | WASD / Space / Shift':'WASD move | Space jump | Shift sprint | Drag camera | Mouse wheel zoom | Ctrl camera lock'}};
 window.addEventListener('keydown',kd);window.addEventListener('keydown',ctrl);window.addEventListener('keyup',ku);window.addEventListener('blur',blur);canvas.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);window.addEventListener('pointermove',move);canvas.addEventListener('wheel',wheel,{passive:false});canvas.tabIndex=0;
 function resize(){let w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 function frame(now){if(!active)return;let dt=Math.min((now-prev)/1000,.04);prev=now;let f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown')),s=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));let len=Math.hypot(f,s)||1,speed=keys.has('ShiftLeft')?8:4.5;
 let dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)*speed*dt/len,dz=(-Math.cos(yaw)*f+Math.sin(yaw)*s)*speed*dt/len;
 const hit=(x,z,y)=>solids.slice(1).some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35&&y<b.y+b.h/2&&y+2.8>b.y-b.h/2);
 if(!hit(pos.x+dx,pos.z,pos.y))pos.x+=dx;if(!hit(pos.x,pos.z+dz,pos.y))pos.z+=dz;
 if(grounded&&keys.has('Space')){vy=8.5;grounded=false}let oldY=pos.y;vy-=21*dt;pos.y+=vy*dt;grounded=false;
 for(const b of solids){let top=b.y+b.h/2;if(vy<=0&&Math.abs(pos.x-b.x)<b.w/2+.3&&Math.abs(pos.z-b.z)<b.d/2+.3&&oldY>=top-.12&&pos.y<=top){pos.y=top;vy=0;grounded=true}}
 if(pos.y< -12){pos.set(0,0,5);vy=0}avatar.position.copy(pos);avatar.rotation.y=yaw;
 let step=(f||s)?Math.sin(now*.013)*.55:0;arms[0].rotation.x=step;arms[1].rotation.x=-step;legs[0].rotation.x=-step;legs[1].rotation.x=step;
 let target=new T.Vector3(pos.x,pos.y+2,pos.z);camera.position.set(target.x+Math.sin(yaw)*distance*Math.cos(pitch),target.y+Math.sin(pitch)*distance+1,target.z+Math.cos(yaw)*distance*Math.cos(pitch));camera.lookAt(target);renderer.render(scene,camera);frames++;if(now-lastFps>1000){info.dataset.fps=Math.round(frames*1000/(now-lastFps));frames=0;lastFps=now}raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame);
 return ()=>{active=false;cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',kd);window.removeEventListener('keydown',ctrl);window.removeEventListener('keyup',ku);window.removeEventListener('blur',blur);canvas.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('pointermove',move);canvas.removeEventListener('wheel',wheel);info.remove();geo.dispose();[ground,platform,treeMat,trunkMat,...Object.values(mats)].forEach(m=>m.dispose());renderer.dispose()};
}
