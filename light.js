// Coordinates for all animated elements use a 640 x 360 grid.
const TAU=Math.PI*2;
const {PI,sin,cos,round,floor,min,max,abs}=Math;
const clip=x=>min(1,max(0,x));
const ease=x=>clip(x)**2*(3-2*clip(x));
const mix=(a,b,f)=>a+(b-a)*f;
const blend=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f));
const rgb=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4),16)];
function palette(colors) {
  const stops=colors.split(' ').map(rgb);
  return Array.from({length:256},(_,i)=>{
    const k=i*(stops.length-1)/255, j=min(stops.length-2,floor(k));
    return blend(stops[j],stops[j+1],k-j);
  });
}
function seeded(s) {
  return ()=> (s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296;
}
function surface(w,h) {
  const c=document.createElement('canvas');
  c.width=w; c.height=h;
  return c.getContext('2d');
}
function glow(g,x,y,r,c,alpha) {
  if(alpha<=0)return;
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
  g.save();
  g.globalCompositeOperation='screen';
  g.globalAlpha*=clip(alpha);
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
  g.restore();
}
function dot(g,x,y,w,h,c) {
  g.fillStyle=c;
  g.fillRect(round(x),round(y),w,h);
}
const seasons=['spring','summer','autumn','winter'];
const weathers=['clear','cloud','rain','storm','snow'];
function daylight(season) {
  const i=seasons.indexOf(season);
  return {sunrise:[5.9,5.0,6.1,7.1][i],sunset:[18.35,19.25,17.85,16.95][i]};
}
function climate(season,hour,weather) {
  const {sunrise,sunset}=daylight(season);
  const elevation=min(hour-sunrise,sunset-hour);
  const night=ease((0.22-elevation)/1.72);
  const clear=weather==='clear';
  const dusk=(1-night)*ease(1-abs(elevation-0.32)/2.35)*(clear?1:0.14);
  const cloud=[0,0.54,0.66,0.88,0.56][weathers.indexOf(weather)];
  const rain=weather==='rain'?0.68:weather==='storm'?1:0;
  return {season,hour,weather,clear,night,dusk,cloud,rain,storm:rain,snow:+(weather==='snow'),
    lights:ease((1.2-elevation)/2.1+cloud*0.36),
    dayPhase:clip((hour-sunrise)/(sunset-sunrise)),sunrise,sunset};
}

// The scene supplies separate lighting for sky, buildings, plants and terrain.
function illuminate(image,painter,e) {
  const g=surface(1280,720);
  g.drawImage(image,0,0,1280,720);
  const pixels=g.getImageData(0,0,1280,720);
  const data=pixels.data;
  const shade=painter.shader(e);
  const {night,cloud}=e;
  for(let y=0,i=0;y<720;y++){
    for(let x=0;x<1280;x++,i+=4){
      const r=data[i],a=data[i+1],b=data[i+2],lum=(r*3+a*6+b)/10;
      let [R,G,B]=shade(x/2,y/2,r,a,b,lum|0);
      if(cloud){
        const grey=(R*0.3+G*0.6+B*0.1)*(e.snow?1.03:0.79);
        const f=cloud*(1-night*0.4);
        R=mix(R,grey*0.80+5,f); G=mix(G,grey*0.93+9,f); B=mix(B,grey+24,f);
      }
      data[i]=R;data[i+1]=G;data[i+2]=B;
    }
  }
  g.putImageData(pixels,0,0);
  g.scale(2,2);
  painter.accents(g,e);
  return g.canvas;
}

const weatherSeed=seeded(213);
const motes=Array.from({length:545},()=>Array.from({length:6},weatherSeed));
function atmosphere(g,s,e,streetLevel,fall) {
  const f=s/24, t=TAU*f;
  const {night,snow,rain}=e;
  const count=round((snow*235+rain*505)*fall);
  g.save();
  if(!count) {
    g.restore();
    return;
  }
  for(let i=0;i<count;i++){
    const [a,b,d,j,k,h]=motes[i];
    const speed=snow?1+floor(3*d):11+round(d*15);
    const u=(b+f*speed)%1;
    const impact=streetLevel+(360-streetLevel)*h;
    const y=(impact+15)*u-14;
    const shift=snow?sin(4*t+11*j)*(3+d*9)+sin(t*3+y*0.04)*4-y*0.11:-y*(0.13+rain*0.1);
    const x=(a*660+shift+660)%660-10;
    if(snow) {
      g.globalAlpha=(0.32+0.65*k)*(0.85-0.15*cos(t*7+a*25));
      dot(g,x,y,d>0.8?2:1,d>0.89?2:1,'#fcfdff');
    }else{
      g.globalAlpha=(0.09+0.31*k)*(0.55+rain*0.45);
      g.fillStyle='#d1e8ff';
      for(let j=0;j<2+d*4;j++)g.fillRect(round(x+j*0.23),round(y-j),1,1);
      if(u>0.94 && i%3===0) {
        dot(g,x-2,impact,5,1,'#d9eaff');
        dot(g,x+2,impact-1,1,1,'#c0d4ff');
      }
    }
  }
  if(e.weather==='storm'){
    for(const when of [4.25,4.48,17.7]){
      g.globalAlpha=(0.1+0.12*night)*max(0,1-abs(when-s)*6);
      dot(g,0,0,640,360,'#d3e3ff');
    }
  }
  g.restore();
}

function constellation(g,s,e,ceiling,moon) {
  if(e.night<0.01 || !e.clear)return;
  const t=s*TAU/24;
  g.save();
  for(const [a,b,d,j,k] of motes) {
    const x=floor(a*640),y=floor(b*217);
    if(y>=ceiling(x) || (moon && (moon[0]-x)**2+(moon[1]-y)**2<380))continue;
    g.globalAlpha=e.night*(0.4+0.26*sin(j*24+t*round(3+k*8)))*(0.42+d*0.68);
    dot(g,x,y,1,1,'#ffeece');
    if(d>0.96)glow(g,x,y,4,'#a0d9ff',0.5);
  }
  g.restore();
}
function airborneLeaves(g,s,season,x0,y0,span,count) {
  const t=s*TAU/24;
  const colors=season==='spring'?['#ffd6db','#faacbf','#fff6eb']:['#ef8232','#f6c560','#af562d'];
  g.save();
  for(let i=0;i<count;i++){
    const [a,b,d,j,k]=motes[i];
    const u=(s/24*(1+floor(3*d))+a)%1;
    const x=x0+span*b+sin(t*3+a*33)*12+sin(u*19+j*7)*9-u*69;
    const y=y0+u*(335-y0)+cos(u*31+k)*6;
    g.globalAlpha=0.83*min(1,u*14,(1-u)*10);
    dot(g,x,y,1+round(1+sin(11*t+47*k)),1,colors[i%3]);
    if(k>0.62)dot(g,x+1,y+1,1,1,colors[(i+1)%3]);
  }
  g.restore();
}
