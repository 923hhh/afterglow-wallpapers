const dome=(()=>{
  const nightGround=palette('080f21 141d36 202c4d 34426a 4c6691 8595b5 c4d4ed');
  const blossom=palette('22233a 594464 995779 e590a8 f9bfc8 fff5ee');
  const copper=palette('222636 57323a 9b443a d36a39 f7ae54 ffe4a0');
  const glass=palette('202145 363064 593e91 8352ad c797ef 8cdfea fffff0');
  const sky=palette('11142d 17204a 33427b 6f74ae');
  function canopy(x) {
    return 210-156*Math.sqrt(max(0,1-((x-430)/162)**2));
  }
  function shader(e){
    const {season,dusk,night}=e;
    const day=(1-dusk-night);
    const warm=season==='autumn', spring=season==='spring';
    const deciduous=[[57,222,44,48],[193,247,44,32],[316,220,44,44],
      [495,237,39,34],[627,194,28,45]];
    return (x,y,r,g,b,L)=>{
      const garden=y>163 && (g>b*1.19 || g>r*1.14) && g>41;
      const panel=y>=canopy(x)-1 && y<183 && r>g*1.036 && r>165 && g>94;
      if(panel){
        const c=glass[L];
        return [mix(r+day*(g-r),c[0],night*0.87),
          mix(g+day*13,c[1],night*0.9),mix(b+day*29,c[2],night)];
      }
      if(y<162 && y<canopy(x)){
        const skyMix=ease((162-y)/36);
        const cloud=clip((r-g)/59);
        const f=clip(0.2+0.61*y/160+cloud*0.18-(200-L)/460);
        const c=sky[round(255*f)];
        const tone=blend([r,g,b],[95+y*0.68+cloud*65,169+y*0.34+cloud*28,217+cloud*31],day*0.81);
        return blend([mix(r,nightGround[L][0],night),mix(g,nightGround[L][1],night),mix(b,nightGround[L][2],night)],blend(tone,c,night),skyMix);
      }
      if(garden){
        if(warm) [r,g,b]=blend([r,g,b],copper[L],y<280?0.91:0.64);
        else if(spring && y<274 && r>g*0.66 && L>93 &&
          deciduous.some(([u,v,a,b])=>((x-u)/a)**2+((y-v)/b)**2<1)){
          [r,g,b]=blend([r,g,b],blossom[L],0.9);
        }else if(season==='summer'){r*=0.78;g*=1.02;b+=9;}
      }
      if(y>178 && y<222 && r>222 && g>155 && b<174 && !garden && (y<195||y>204)){
        return blend([r,g,b],[255,191,107],night);
      }
      return [mix(r+day*(b-r)*0.16,nightGround[L][0]+r*.05,night),
        mix(g+day*6,nightGround[L][1],night),
        mix(b+day*10,nightGround[L][2]+b*.04,night)];
    };
  }

  function accents(g,e){
    glow(g,428,104,225,'#c695ff',e.night*0.23);
    glow(g,530,209,34,'#ff9147',e.lights*0.81);
    glow(g,529,297,51,'#ffb062',e.lights*0.47);
    const rand=seeded(114);
    if(e.lights>0.01){
      for(let i=0;i<96;i++) {
        const x=round(49+rand()*96),y=181+floor(rand()*3)*4;
        if(e.lights>rand())dot(g,x,y,1+i%3,1,i%5?'#ffbd86':'#79cafc');
      }
      for(let i=0;i<13;i++){
        const x=162+i*4;
        if(rand()<e.lights)dot(g,x,199,2,2,'#ffdea9');
      }
    }
    if(e.season==='spring'||e.season==='autumn'){
      for(let i=0;i<450;i++){
        const x=640*rand(),y=rand()*70+291;
        if(abs(x-234+0.8*(y-324))<41)continue;
        const c=e.season==='spring'?['#ffc1ce','#f0a2bb','#fff7dd']:['#ffb453','#ffa047','#bb4025'];
        g.globalAlpha=0.9-0.62*e.night;
        dot(g,x,y,1+(i%3),1,c[i%3]);
      }
      g.globalAlpha=1;
    }
  }
  function airship(g,s,e){
    const p=(s+6)/24%1,x=round(-60+p*414);
    if(x>307 || x<-29)return;
    g.save();
    g.translate(x,round(65-24*p+sin(p*12)));
    g.globalAlpha=ease((305-x)/44)*0.89;
    const hull=e.night>0.4?'#616293':'#ffc4a2';
    const base=e.night>0.4?'#303865':'#9b6d78';
    for(let j=-5;j<=5;j++){
      let w=round(17*Math.sqrt(1-(j/5.2)**2));
      dot(g,-w,j,2*w,1,j>1?base:j===-4?'#ffeabb':hull);
    }
    for(let j=0;j<5;j++){
      dot(g,-18,-5+j,j+2,1,base);dot(g,-18,5-j,j+2,1,base);
    }
    dot(g,-5,5,10,3,base);
    for(let k=-4;k<5;k+=2)dot(g,k,6,1,1,'#ffefa9');
    dot(g,-10,-4,2,7,'#a86879');
    if(sin(TAU*s)>0.36)dot(g,-18,-5,1,1,'#ff7064');
    g.restore();
  }
  // The two walkers share one umbrella. Work at the source canvas resolution.
  function umbrella(g,s,e){
    const [rim,shadow,cloth,light,rib]=e.night>0.5
      ? ['#252b3d','#333b50','#465369','#52617a','#3c465b']
      : ['#3b4858','#4a5a69','#607687','#788d9a','#546775'];
    g.save();
    g.scale(0.5,0.5);
    g.translate(495,575);
    dot(g,0,0,1,14,rim);
    dot(g,-1,13,2,2,shadow);
    dot(g,0,-11,1,3,rim);
    const widths=[5,8,11,13,14,15,16,16,17];
    for(let i=0;i<widths.length;i++){
      const w=widths[i],y=i-widths.length;
      dot(g,-w,y,2*w,1,rim);
      const half=widths[i-1]||0;
      if(!half)continue;
      dot(g,-half,y,2*half,1,shadow);
      dot(g,-half,y,half+round(w*0.44),1,cloth);
      dot(g,-half,y,i<4?half:1,1,light);
      dot(g,-round(w*0.52),y,1,1,rib);
      dot(g,round(w*0.42),y,1,1,rib);
    }
    for(const [x,width] of [[-17,8],[-9,9],[0,9],[9,8]]){
      dot(g,x,0,width,1,rim);
      dot(g,x+2,0,width-4,1,shadow);
      dot(g,x,1,1,1,rim);
    }
    for(const x of [-17,16]){
      const fall=(s*2+(x>0?0.4:0))%1;
      g.globalAlpha=(1-fall)*0.8;
      dot(g,x-floor(fall*3),2+24*fall*fall,1,2,'#d2e8ff');
    }
    g.restore();
  }
  function motion(g,s,e){
    const t=TAU*s/24;
    constellation(g,s,e,x=>min(128,canopy(x)-3));
    if(e.clear)airship(g,s,e);
    g.save();
    // Stagger the rows to follow the dome's meridians.
    for(let i=0;i<150;i++){
      const [u,v,d,j]=motes[i], y=round(62+v*92);
      const span=150*Math.sqrt(1-((210-y)/156)**2);
      const x=round(430+span*(u*2-1));
      const beam=max(0,cos(2*t-u*5+y*0.022))**12;
      g.globalAlpha=beam*(0.27+0.48*e.night)*(0.55+0.45*cos(t*7+d*10));
      dot(g,x,y,round(2+d*6),1+round(j*2),i%3?'#fff4cd':'#98faff');
      if(j>0.85)glow(g,x,y,9,'#ffe9b8',0.6);
    }
    g.restore();
    for(const [u,v] of [[250,155],[193,167],[83,167]]){
      if(sin(t*13+u)>0.26){
        dot(g,u,v,1,1,'#ff774e');glow(g,u,v,4,'#ff6c38',0.5);
      }
    }
    if(e.rain)umbrella(g,s,e);
    else if(e.season==='winter'){
      for(const x of [244,251]){
        for(let i=0;i<7;i++){
          const p=(s/4+i*0.033+x*0.63)%1;
          dot(g,x-1-p*5,291-9*p,1+round(p*2),1,'#fcfaff'+(p<0.57?'41':'17'));
        }
      }
    }else if(e.season==='summer' && e.clear){
      for(let i=0;i<63;i++){
        const [a,b,d,j]=motes[i];
        const x=a*635+8*cos(t*3+d*21),y=250+b*97+sin(t*4+j*24)*7;
        const f=0.5+0.5*cos(t*5+i*22);
        if(f>0.6)dot(g,x,y,1,1,'#faffaf');
        glow(g,x,y,6,'#eff96f',f*(0.24+0.65*e.lights));
      }
    }else if(e.season!=='summer'){
      airborneLeaves(g,s,e.season,23,183,710,49);
    }
  }
  return {shader,accents,motion};
})();
