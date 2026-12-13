// Trace the mesa silhouette. The sun moves behind this ridge, never across the asphalt.
const road = (()=>{
  const path=[[0,168],[19,168],[28,161],[132,159],[151,164],[153,185],[246,188],
    [255,201],[269,203],[290,208],[319,221],[333,219],[360,207],[389,205],
    [397,198],[419,197],[422,189],[479,190],[489,188],[490,180],[501,174],
    [518,178],[535,174],[549,184],[549,192],[578,192],[583,177],[587,170],
    [598,176],[602,170],[609,172],[612,192],[640,189]];
  const ridge=Array.from({length:640},(_,x)=>{
    const i=path.findIndex(p=>p[0]>x), [a,y]=path[i-1], [b,z]=path[i];
    return floor(mix(y,z,(x-a)/(b-a)));
  });
  const sunny=palette('20457b 508dd0 7ac4f0 ffecce');
  const dark=palette('100f34 232357 5b4887 ce8095');
  const dawn=palette('473768 cb6781 ffad79 ffd6aa');
  const rock=palette('1b142d 582f4a a34c39 d58247 eeb871 ffe0a0');
  const moonlit=palette('0d0b1f 241d40 433568 75659a b2a6ce');
  const frost=palette('302c40 714e59 9b7375 c4ccdb f5f1e6');
  const sign=(x,y)=>x>483 && x<553 && y>171 && y<238 && abs(x-518)<32-max(0,y-214)*0.6;
  function shader(e){
    const {night,dusk,dayPhase,season}=e;
    const cold=season==='winter', warm=season==='autumn', evening=dayPhase>0.5;
    const solar=e.clear && evening?dusk:0;
    const hue=Array.from({length:256},(_,L)=>{
      const d=blend(sunny[L],dawn[L],evening?0:dusk);
      return blend(d,dark[L],night);
    });
    const land=Array.from({length:256},(_,L)=>blend(cold?frost[L]:rock[L],moonlit[L],night));
    const highClouds=new Float32Array(1280*244);
    return (x,y,r,g,b,L)=>{
      const top=ridge[floor(x)], isSign=sign(x,y) && (b>65||L<48);
      const sky=y<top || (y<top+5 && g>85 && r>222 && !isSign);
      if(sky&&!isSign){
        const disk=clip((67-Math.hypot(x-320,y-188))/12);
        const skyLevel=round(min(255,y*1.16));
        // Recover cloud cover from the brightness of the warm sky plate.
        // Fill the old solar disc with a strip of clouds from higher in the sky.
        const raw=g-24-y*0.74;
        if(y<122)highClouds[y*2560+x*2]=raw;
        const delta=disk>0?mix(raw,highClouds[(y-105)*2560+x*2]*0.78,disk):raw;
        const veil=clip(abs(delta)/86)*(delta>0?0.68:0.35);
        const cloudColor=delta>0?[255,250,232]:[57,69,127];
        const tone=blend(hue[skyLevel],cloudColor,veil*(1-night*0.77));
        if(!e.clear)return tone;
        const original=solar*ease((dayPhase-0.908)/0.06);
        return blend(tone,blend([r,g,b],[255,169,64],disk*(1-original)),solar);
      }
      if(isSign){
        return blend([r*0.97,g+18,b+33],[r*0.46,g*0.56,b*0.72+14],night);
      }
      const dx=x-321, dz=y-222;
      const lane=dz>0 && (dx<0?-dx<dz*min(3.32,1.26+dz*0.021):dx<dz*1.32) || (dz>0 && abs(dx)<dz*0.59 && L>107);
      let key=L;
      if(!lane&&cold && y>218 && g>60 && r>g+30)key=min(255,L+54);
      let c=land[key];
      if(lane){
        const grey=L>105?[r,g+35,b+40]:[L+6,L+3,L+19];
        c=blend(grey,c,night);
      }else if(!cold&&y>226&&y<350&&r<203&&g<80&&season==='spring'){
        c=blend(c,[L+13,L*1.31+11,0.66*L+10],(1-night)*0.74);
      }else if(y<222 && !isSign){
        const air=clip(0.17+0.55*(1-abs(dx)/315));
        c=blend(c,[88,116,176],air*(1-night));
      }
      return blend(c,[r,g,b],dusk*(cold?0.36:warm?0.9:1));
    };
  }
  function orb(g,e){
    const {night,dusk,dayPhase}=e;
    const phase=dayPhase>0.5?1-dayPhase:dayPhase;
    const moon=night>0.55;
    const x=moon?361+round(sin(e.hour*TAU/24)*86):320+round(104*sin(TAU*dayPhase));
    const y=moon?67:round(194-144*sin(phase*PI));
    const radius=moon?18:round(21+dusk*30);
    g.save();
    g.beginPath();
    for(let u=0;u<640;u++)g.rect(u,0,1,ridge[u]);
    g.clip();
    g.globalAlpha=moon?night:(1-night)*(1-ease((dayPhase-0.908)/0.06));
    glow(g,x,y,radius*2.45,moon?'#9bcaff':'#ffb44e',moon?0.58:0.46);
    for(let k=-radius;k<=radius;k++){
      const h=floor(Math.sqrt(radius*radius-k*k));
      dot(g,x-h,y+k,2*h,1,moon?'#fff3d9':dusk>0.6?'#ffda74':'#fff5be');
    }
    if(moon){
      dot(g,x-10,y-6,6,3,'#f4dcc6');dot(g,x+4,y+6,6,2,'#f3e0c7');
      dot(g,x+6,y+4,3,2,'#f3e0c7');
    }
    if(!moon&&dusk>0.55){
      for(const [u,v,w] of [[-55,-19,22],[-56,-16,28],[4,-11,39],[-9,-8,23],[-40,3,25],[-55,5,44],[17,8,50],[-48,12,74]]){
        dot(g,x+u,y+v,w,1,'#fb953c');
      }
    }
    g.restore();
  }
  function accents(g,e){
    const {night,season}=e;
    if(e.clear)orb(g,e);
    // Small variations in the desert verge are tied to rainfall and the time of year.
    const rand=seeded(66),winter=season==='winter';
    const flower=season==='spring'?['#f16b76','#e492d6','#ffd4a7']:['#eca143','#cb642d','#e3a73f'];
    g.save();
    g.globalAlpha=(1-night*0.76)*(winter?0.88:0.84);
    for(let i=0;i<190;i++){
      const u=rand()*640, v=rand()*127+230;
      if(u>320-(v-222)*3.87 && u<323+(v-222)*1.56 || abs(u-518)<6)continue;
      const n=round((v-198)/19);
      for(let j=0;j<n;j++){
        const dx=u+(rand()-0.5)*n*2,dy=v+rand()*3;
        if(winter){
          dot(g,dx,dy,n,1,'#edeaf7');dot(g,dx+1,dy+1,n-1,1,'#bac1da');
        }else if(season!=='summer'){
          dot(g,dx,dy,1,n,'#564033');
          dot(g,dx-1,dy,2,1,flower[floor(rand()*3)]);
        }
      }
    }
    for(const [u,v] of [[53,203],[42,220],[66,217],[442,204],[432,220],[452,218],[134,221],[470,226],[597,213]]){
      if(winter)dot(g,u-3,v,7,2,'#e5e1f5');
      if(season==='spring'){
        dot(g,u-3,v-2,5,3,'#e64164');dot(g,u-1,v-3,3,2,'#ffcd8e');
      }
    }
    g.restore();
  }
  function motion(g,s,e){
    const t=TAU*s/24;
    constellation(g,s,e,u=>ridge[u]-4,[361+round(sin(e.hour*TAU/24)*86),67]);
    if(e.clear){
      g.save();
      if(e.night>0.3){
        const v=(s+4)%24;
        if(v<1.6)for(let i=0;i<39;i++){
          g.globalAlpha=clip(sin(v*PI/1.6))*(1-i/39)*e.night;
          dot(g,490-v*115+i,14+v*45-i*0.38,2,1,'#ffefc2');
        }
      }else{
        for(const [a,b,d,j] of motes.slice(0,38)){
          const y=219+floor(16*b);
          g.globalAlpha=(1-e.night)*(.12+.08*sin(13*t+j*16));
          dot(g,310+55*a+sin(t*7+d*32)*6-y%11,y,3+floor(14*j),1,'#ffe3c6');
        }
        for(let i=0;i<4;i++){
          const x=62+i*13+84*sin(t-1.4),y=99-13*i+6*cos(t*3+i);
          const flap=round(sin(27*t+i*2.3));
          dot(g,x,y,1,1,'#632d3b');dot(g,x-2,y+flap,2,1,'#632d3b');dot(g,x+1,y+flap,2,1,'#632d3b');
        }
      }
      g.restore();
    }
    drawTraffic(g,s,e);
    if(e.season==='autumn' && e.clear){
      const p=(s-8)/7;
      if(p>0 && p<1){
        const x=668-p*714,y=321+p*31-abs(sin(p*PI*6))*13;
        dot(g,x-10,324+p*31,22,2,'#36192b88');
        for(let i=0;i<92;i++){
          const a=i*3.58-s*4, r=3+8*(i%9)/8;
          dot(g,x+cos(a)*r,y+sin(a)*r,2,1,i%3?'#5b3334':'#dd8b42');
        }
      }
    }
  }
  return {shader,accents,motion};
})();
