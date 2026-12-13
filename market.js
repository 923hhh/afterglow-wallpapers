const market = {
  shader(e) {
    const {season,night,dusk,lights} = e;
    const blossom = palette('633752 9e4267 dc78a0 ffa6bd ffd0df fff5ec');
    const foliage = palette('173447 244536 398347 7fb341 cce974 f2fcb5');
    const frost = palette('2c3549 51617d 7c95ad b6cada e1edfc fffaff');
    const home=ease((lights-0.3)/0.55), counter=ease(lights*1.85);
    const pane=(x,y,x0,x1,y0,y1)=>x>=x0 && x<x1 && y>=y0 && y<y1;
    return (x,y,r,g,b,L)=>{
      const maple=x<311 && (y<54 || (x<74 && y<105)) && r>g*1.47 && r>b*1.32;
      const ginkgo=x>537 && y>25 && y<216 && r>170 && g>b*1.5 && r>b*1.9;
      if(maple || ginkgo) {
        if(season==='winter') [r,g,b]=frost[L];
        if(season==='summer' || (season==='spring' && ginkgo)) [r,g,b]=foliage[L];
        if(season==='spring' && maple) [r,g,b]=blossom[L];
      } else if(y<151 && g>r*0.89 && g>b*1.48 && g>62) {
        if(season==='winter') [r,g,b]=frost[round(L*0.8)];
        if(season==='spring' && r>g*0.96) [r,g,b]=blossom[L];
      }
      if(season==='winter' && y>=280 && y<=344 && L>110 && r-b<63 && x<615) {
        [r,g,b]=blend([r,g,b],frost[L],ease((L-110)/45));
      }
      const d=dusk*clip(L/115);
      const azimuth=e.dayPhase>0.5?1-x/640:x/640;
      const p=[mix(r+(27+25*azimuth)*d,4+r*0.158,night),
        mix(g-22*d,6+g*0.203,night),mix(b-34*d,17+b*0.268+L*0.054,night)];
      if(!lights) return p;
      if(y<165) {
        // Only the panes catch light. Keep cables, frames, shutters and railings in silhouette.
        if((x>=357.5 && x<373.5 || x>=376 && x<391.5) &&
            (y>=46 && y<56.5 || y>=60.5 && y<72.5 || y>=74.5 && y<84)) {
          const v=0.42+(y-46)/100+(x-357)*0.004;
          const aboveLeaves=1-ease((y-66)/16)*ease((381-x)/12);
          return blend(p,[253*v,155*v,84*v],home*aboveLeaves*ease((L-22)/29)*ease((b-g+25)/24));
        }
        if(pane(x,y,395,426.5,45.5,84.5)) {
          const v=clip(1-Math.hypot((x-405)/41,(y-73)/43));
          return blend(p,[92+r*0.62,48+g*0.51,26+b*0.27],home*(0.42+v*0.51)*ease((L-58)/80));
        }
        if(pane(x,y,554,579,18,44.5)||pane(x,y,583,606,18,44.5)){
          if(r>160) return p;
          return blend(p,[25+L*0.22,37+L*0.44,58+L*0.63],ease(lights*2-0.72)*ease((b-r+20)/30));
        }
        if(pane(x,y,173,189,61,84)){
          const v=clip(1-Math.hypot((x-182)/10,(y-79)/18));
          return blend(p,[106+r*0.5,60+g*0.46,25+b*0.37],home*v*0.82);
        }
      } else if(y<196) {
        const fishing=x>142 && x<324;
        if(fishing || pane(x,y,334,515,168,195)) {
          const v=ease((L-65)/132);
          return blend(p,fishing?[18+110*v,36+125*v,64+106*v]:[18+137*v,45+94*v,49+44*v],counter*0.78);
        }
      } else if(y<276) {
        if(pane(x,y,404,510,211,258)) {
          const v=clip(1-Math.hypot((x-461)/62,(y-212)/50));
          return blend(p,[r*0.55+3,g*(0.67+0.36*v)+17*v,b*(0.87+0.36*v)+44*v],ease(lights*3));
        }
        if(pane(x,y,10,124,196,274)) {
          const v=clip(1.1-Math.hypot((x-69)/65,(y-231)/59));
          return blend(p,[r*1.27+10,g*0.82+4,b*0.43+10],lights*(0.16+0.76*v));
        }
        if(pane(x,y,156,311,200,274)) {
          const v=clip(1.1-Math.hypot((x-234)/95,(y-215)/72));
          return blend(p,[r*1.12+7,g*0.98+4,b*0.64+9],counter*(0.19+v*0.55));
        }
        if(pane(x,y,340,513,199,272)){
          const v=clip(1-Math.hypot((x-455)/99,(y-233)/51));
          return blend(p,[r*0.4,g*0.77+34,b*1.16+41],v*counter*0.52);
        }
      } else if(y>=280 && y<326 && x<518){
        const v=(y-280)/46;
        const [cx,w,c]=x<139?[70,58,[104,65,51]]:x<335?[223,76,[99,72,56]]:[451,59,[28,96,124]];
        const edge=ease((1-abs(x-cx+v*10)/(w+v*27))*2);
        const f=floor(edge*(1-v)**1.35*7)/7;
        return blend(p,c,night*f*clip((L-70)/120)*0.61);
      }
      return p;
    };
  },

  accents(g,e) {
    const {season,lights,night}=e;
    const rand=seeded(619);
    if(season==='winter' || e.snow) {
      const ice=night>0.5?'#4e6389':'#f3f7ff', low=night>0.5?'#374c70':'#b6c6e1';
      for(const [x,y,w] of [[0,134,131],[316,6,205],[141,164,184],[333,167,183],[334,102,187],
        [132,109,181],[0,342,69],[175,342,13],[265,342,108],[576,342,35],
        [0,351,640],[0,278,57],[420,277,105],[568,278,46]]) {
        for(let k=0;k<w;k++){
          const h=round(1.25+0.72*rand()+0.68*cos(0.22*k)+sin(0.09*k));
          if(h>0) {dot(g,x+k,y,1,1,low);dot(g,x+k,y-h,1,h,ice);}
        }
      }
    }
    if(season==='spring') {
      for(const [x,y] of [[157,85],[251,94],[313,91],[412,89],[463,92],[394,254],[20,249]]){
        for(let j=0;j<19;j++){
          const u=x+rand()*22-11,v=y+rand()*8-4;
          dot(g,u,v,2,2,night>0.5?'#995d86':'#fb7799');
          dot(g,u,v,1,1,night>0.5?'#b992ca':'#fff6dc');
        }
      }
    }
    // Paint out the baked fish in the small open-water gaps, then animate the shoal.
    for(const [x,y,w,h] of [[480,220,13,7],[465,230,11,6],[474,239,11,6]]){
      const ox=(x-14)*2;
      g.drawImage(g.canvas,ox,y*2,w*2,h*2,x,y,w,h);
    }
    for(const [x,y,w] of [[451,206,29],[61,210,15],[194,198,33],[240,198,33]]) {
      const c=x>400?'#8edee7':'#f7c074';
      g.globalAlpha=lights;
      dot(g,x,y,w,1,c);
      glow(g,x+w/2,y,11,c,0.15);
      g.globalAlpha=1;
    }
  },

  motion(g,sec,e) {
    const t=sec*TAU/24;
    g.save();
    // Tiny koi swim around the stems. Turns are staggered, with a trailing tail.
    for(let i=0;i<4;i++){
      const phase=t*(i%2+1)+i*2.4;
      const x=468+sin(phase)*(25-i*2), y=220+i*7+sin(phase*2+i)*2;
      const face=cos(phase)>0?1:-1;
      const w=1+round(abs(cos(phase))*3);
      dot(g,x-w,y,2*w,2,'#ffeab1');
      dot(g,x-w+1,y-1,w,3,i===1?'#f2b72f':'#ff6632');
      dot(g,x+face*(w-1),y,1,1,'#372241');
      dot(g,x-face*(w+1),y+round(sin(t*32+i)),2,2,'#ff8b57');
    }
    for(let i=0;i<24;i++){
      const h=(sec/24*(5+i%3)+i*0.37)%1;
      const x=(i%3===0?489:435)+sin(18*h+i)*2+i%4;
      g.globalAlpha=0.3+sin(PI*h)*0.47;
      dot(g,x,248-h*32,i%3?1:2,1,'#acfcff');
    }
    for(let k=0;k<10;k++) {
      g.globalAlpha=0.3+0.25*sin(11*t+k);
      dot(g,411+k*9+4*sin(5*t+k),214+k%2,5,1,'#ddffff');
    }
    g.restore();
    if(e.rain && e.lights) {
      g.save();
      for(let i=0;i<133;i++) {
        const [u,v,r]=motes[i];
        const x=[69,227,460][i%3]+(u-0.5)*51+sin(t*5+v*51)*2;
        g.globalAlpha=e.rain*e.lights*(0.33-v*0.23);
        dot(g,x,281+v*25,1+round(r*9),1,i%3===2?'#67ddff':'#ffcb84');
      }
      g.restore();
    }
    // All three birds pass behind the striped pole and the ginkgo.
    g.save();
    g.beginPath();
    for(const [x,w] of [[0,540],[551,64],[630,10]])g.rect(x,260,w,44);
    g.clip();
    drawGeese(g,sec,e,296);
    g.restore();
    if(e.season==='spring' || e.season==='autumn') {
      airborneLeaves(g,sec,e.season,28,12,230,18);
      airborneLeaves(g,sec,e.season,567,104,107,13);
    }
    if(e.season==='summer' && !e.rain && e.lights>0){
      for(let i=0;i<19;i++){
        const x=140+i*23+sin(t*2+i)*12, y=100+cos(t*3+i*3)*23;
        glow(g,x,y,4,'#efff6a',e.lights*(0.45+0.45*sin(6*t+i*9)));
      }
    }
  }
};
