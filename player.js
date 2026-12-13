const g=document.querySelector('canvas').getContext('2d',{alpha:false});
g.imageSmoothingEnabled=false;
const scenes={
  dome:{title:'穹顶来信',painter:dome,level:278,tour:[
    ['winter',16.65,'clear'],['spring',9,'clear'],['summer',21,'clear'],['autumn',15,'rain']]},
  market:{title:'水街慢日',painter:market,level:281,tour:[
    ['autumn',13,'clear'],['winter',20,'snow'],['spring',7,'clear'],['summer',19.7,'rain']]},
  road:{title:'落日公路',painter:road,level:225,tour:[
    ['summer',18.93,'clear'],['autumn',22,'clear'],['winter',14,'snow'],['spring',8.3,'clear']]}
};
const pictures={dome:'dome.png',meadow:'meadow.png',market:'market.png',road:'road.png'};
const pinned=document.documentElement.dataset.scene;
const names=Object.keys(scenes), frames=new Map(), art={};
function schedule(season){
  const {sunrise,sunset}=daylight(season);
  return [sunrise+0.32,9,13,sunset-0.32,sunset+0.81,22];
}
const home=pinned||location.hash.slice(1);
let active=names.includes(home)?home:'dome';
let nowSec=0,lastTick,current,previous,changeAt;
let pendingFrame;
let seasonIndex=-1,timeIndex=-1,weatherIndex=0;
const seasonAt=d=>seasons[floor((d.getMonth()+10)/3)%4];
function settings(){
  const date=new Date();
  const season=seasons[seasonIndex]||seasonAt(date);
  const hour=timeIndex<0 ? date.getHours()+date.getMinutes()/60 : schedule(season)[timeIndex];
  return [season,hour,weathers[weatherIndex]];
}
const sourceFor=(id,season)=>id==='dome' && season!=='winter'?'meadow':id;
const loading=new Map();
function loadArt(key){
  if(!loading.has(key)){
    const img=new Image();
    img.src=pictures[key];
    loading.set(key,img.decode().then(()=>{art[key]=img;}).catch(error=>{
      loading.delete(key);
      throw error;
    }));
  }
  return loading.get(key);
}
function layer(id,spec){
  const key=id+'-'+spec.join('-');
  if(frames.has(key))return frames.get(key);
  const scene=scenes[id], env=climate(...spec);
  const src=sourceFor(id,spec[0]);
  const pic=illuminate(art[src],scene.painter,env);
  const result={pic,env,scene,spec};
  if(frames.size>=5)frames.delete(frames.keys().next().value);
  frames.set(key,result);
  return result;
}
const blendFrame=surface(1280,720);
function paint(target,f,s,fall=1) {
  target.drawImage(f.pic,0,0);
  target.save();
  target.scale(2,2);
  target.imageSmoothingEnabled=false;
  f.scene.painter.motion(target,s,f.env);
  atmosphere(target,s,f.env,f.scene.level,fall);
  target.restore();
}
function drawPair(a,b,amount,s){
  // Let the sky close first when a shower starts, and clear it only after the last drops.
  const starting=a.env.clear && (b?.env.rain||b?.env.snow);
  const ending=b?.env.clear && (a.env.rain||a.env.snow);
  paint(g,a,s,ending?clip(1-amount*4):1);
  if(amount>0 && b){
    paint(blendFrame,b,s,starting?clip(amount*4-3):1);
    g.globalAlpha=starting?clip(amount/0.75):ending?clip((amount-0.25)/0.75):amount;
    g.drawImage(blendFrame.canvas,0,0);
    g.globalAlpha=1;
  }
}
function drawTour(id,s){
  const tour=scenes[id].tour, i=floor(s/6)%4;
  const f=ease((s%6-4.25)/1.75);
  const a=layer(id,tour[i]), b=f?layer(id,tour[(i+1)%4]):null;
  drawPair(a,b,f,s);
}
function display(){
  const s=nowSec%24;
  const spec=settings();
  const source=sourceFor(active,spec[0]);
  if(!art[source]){
    if(pendingFrame!==source){
      pendingFrame=source;
      loadArt(source).catch(error=>console.error('Failed to load artwork',error));
    }
    if(current)paint(g,current,s);
    return;
  }
  pendingFrame=null;
  const next=layer(active,spec);
  if(current!==next){
    previous=current;
    changeAt=performance.now();
    current=next;
  }
  const amt=ease((performance.now()-changeAt)/850);
  if(previous && amt<1)drawPair(previous,current,amt,s);
  else{paint(g,current,s);previous=null;}
}
function tick(ms){
  if(!document.hidden && (lastTick===undefined || ms-lastTick>=32)){
    if(lastTick!==undefined)nowSec+=min((ms-lastTick)/1000,0.15);
    lastTick=ms;
    display();
  }
  requestAnimationFrame(tick);
}
function selectScene(id){
  active=id;
  document.title=scenes[active].title;
  frames.clear();
  nowSec=0;
  display();
}
window.addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.repeat||!current)return;
  const key=ev.key.toLowerCase();
  if(key==='w')weatherIndex=(weatherIndex+1)%weathers.length;
  else if(key==='t')timeIndex=timeIndex===5?-1:timeIndex+1;
  else if(key==='s')seasonIndex=seasonIndex===seasons.length-1?-1:seasonIndex+1;
  else if(!pinned && ['1','2','3'].includes(key))return selectScene(names[Number(key)-1]);
  else if(!pinned && (key==='arrowright'||key==='arrowleft')){
    return selectScene(names[(names.indexOf(active)+(key==='arrowright'?1:2))%3]);
  }else return;
  display();
});
const ready=(async()=>{
  const initial=sourceFor(active,settings()[0]);
  if(!pictures[initial].startsWith('data:')){
    const preview=new Image();
    preview.src=initial+'-preview.webp';
    const original=loadArt(initial);
    const firstImage=await Promise.race([
      preview.decode().then(()=>preview,()=>original.then(()=>art[initial])),
      original.then(()=>art[initial]),
    ]);
    g.drawImage(firstImage,0,0,1280,720);
    await original;
  }else{
    await loadArt(initial);
  }
  // Let the browser show the original plate while preparing the lighting.
  g.drawImage(art[initial],0,0,1280,720);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  selectScene(active);
  requestAnimationFrame(tick);
})();
