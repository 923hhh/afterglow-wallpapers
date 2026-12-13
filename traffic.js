// Seconds to the camera plane, body shadow, paint, sun-facing rim.
function drawTraffic(ctx, sec, env) {
  const cars = [
    [2, true, '#912839', '#db4331', '#ff9b47'],
    [9, true, '#234056', '#48728a', '#adc9c5'],
    [17, true, '#86514b', '#dfae7f', '#ffdfa1'],
    [5, false, '#56344e', '#9b4e5d', '#f39165'],
    [15, false, '#3b4657', '#798c95', '#ebcaa2'],
  ];
  const night = env.night;
  const wet = env.storm;
  const lamps = Math.min(1, 0.34 + 0.5 * env.dusk + night + wet * 0.4);
  const ink = '#171324';
  const dark = '#2c1b32';
  const chrome = '#ba9690';

  for (const car of cars) {
    const dt = ((car[0] - sec) * (car[1] ? 1 : -1) + 24) % 24;
    car.push(142 / Math.max(0.1, dt));
  }
  cars.sort((a,b) => a[5]-b[5]);
  ctx.save();
  for (const [pass, front, shade, paint, sun, depth] of cars) {
    if (depth > 590 || depth < 7) continue;
    const truck = pass === 2;
    const z = depth;
    const s = z * (front ? 1.08 : 0.74) / 44;
    // The asphalt bends gently left just below the skyline.
    const x = 321 + (front ? -1.84*z + Math.min(14,z*0.58) : z*0.5);
    const y = 222 + z;
    const alpha = Math.min(1, (z-7)/10);
    const bodyLight = 1 - night * 0.64 - wet * 0.1;
    const flip = front ? 1 : -1;
    const box = (u,v,w,h,color) => {
      const a = Math.round(x+flip*u*s), b = Math.round(y+v*s);
      ctx.fillStyle = color;
      ctx.fillRect(a,b,Math.round(x+flip*(u+w)*s)-a,Math.round(y+(v+h)*s)-b);
    };
    function glow(u,v,r,color,brightness) {
      const a=x+flip*u*s, b=y+v*s, radius=Math.max(2,r*s);
      const g=ctx.createRadialGradient(a,b,0,a,b,radius);
      g.addColorStop(0,color);
      g.addColorStop(1,color+'00');
      ctx.globalAlpha = alpha * brightness;
      ctx.fillStyle=g;
      ctx.fillRect(a-radius,b-radius,2*radius,2*radius);
    }

    ctx.globalAlpha = alpha * 0.45;
    for (let j=0;j<11;j++) box(-21-j*0.6,-3+j,43-j*0.45,1,ink);
    ctx.globalAlpha = alpha;
    box(-20,-8,40,6,ink);
    box(-20,-5,6,5,ink);
    box(14,-5,6,5,ink);
    const roof = truck ? -32 : -29;
    const cab = truck ? 16 : 14;
    // A receding strip for each column of side panel, converging on the horizon.
    const side = Math.max(0,(Math.abs(x-321)/s-21)*z/(z+335));
    for(let j=0;j<Math.ceil(side);j++){
      const p=j/side, lift=Math.round(j*(front?0.76:2.4));
      const upper = truck && p>0.57 ? -17 : -18;
      box(20+j,upper-lift*0.5,2,14-lift*0.5,ink);
      ctx.globalAlpha = alpha * bodyLight;
      box(20+j,upper+1-lift*0.5,2,10-lift*0.5,paint);
      box(20+j,upper-lift*0.5,2,1,sun);
      if(p>0.61 && p<0.93) box(21+j,-9-lift*0.7,1,9-lift*0.3,ink);
      if(p<(truck?0.45:0.78)) {
        box(cab+j,roof,1,-roof-17,shade);
        box(cab+j,roof+1,1,1,sun);
        box(cab+j,roof+3,1,-roof-21,dark);
        box(cab+j,-21,5,5,paint);
      }
    }
    // Night shading stays local to the painted surfaces.
    ctx.globalAlpha = alpha;
    box(-22,-18,44,14,ink);
    box(-cab-1,roof,2*cab+2,-roof-17,ink);
    box(-19,-21,38,4,ink);
    ctx.globalAlpha = alpha * bodyLight;
    box(-cab,roof,2*cab,2,paint);
    box(-cab+1,roof,2*cab-2,1,sun);
    box(-cab+1,roof+3,2*cab-2,-roof-21,'#412e40');
    box(-cab+1,roof+3,2*cab-2,2,'#8d5a5b');
    box(-cab+2,roof+3,5,1,'#f6a568');
    box(5,-24,5,2,dark);
    box(4,-22,7,4,dark);
    box(-11,-22,7,4,dark);
    for(const dir of [-1,1]) {
      box(dir*16-1,roof+5,2,-roof-22,shade);
      box(dir*19-2,-22,4,3,ink);
      box(dir*19-2,-22,4,1,sun);
    }
    box(-20,-19,40,12,shade);
    box(-18,-20,36,4,paint);
    box(-21,-17,42,4,paint);
    box(-18,-20,36,1,sun);
    box(-14,-18,20,1,shade);
    box(-15,-15,30,1,sun);
    box(-21,-13,42,7,ink);
    box(-21,-6,42,2,chrome);
    box(-21,-6,42,1,'#ffd6a1');
    box(-5,-6,10,4,ink);
    box(-4,-6,8,3,'#ee9036');
    if(front) {
      for(const v of [-12,-10,-8]) box(-10,v,20,1,'#796572');
      box(-2,-11,4,2,chrome);
    } else {
      box(-12,-13,24,6,shade);
      box(-8,-12,16,1,chrome);
    }
    for(const u of [-16,16]) {
      const c=front?'#ffb455':'#ff352a';
      const intensity=front?lamps:0.85;
      glow(u,-10,12,c,intensity*0.63);
      ctx.globalAlpha=alpha*intensity;
      box(u-4,-13,8,6,c);
      box(u-3,-12,6,4,front?'#fff9cf':'#ff8156');
      if(z<16) {
        ctx.fillStyle=front?'#ffefac':'#ff5434';
        ctx.fillRect(Math.round(x+u*s),Math.round(y-10*s),1,1);
      }
      if(wet>0 || (front && night>0)) {
        for(let j=0;j<20;j++){
          ctx.globalAlpha=alpha*(1-j/20)*intensity*(wet*0.42+(front?night*0.14:0));
          const wobble=Math.sin(j*91+sec*Math.PI*2+u);
          box(u-4+wobble*2-j*0.22,4+j,8+wobble*3,1,c);
        }
      }
    }
  }
  ctx.restore();
}
