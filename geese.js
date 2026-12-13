function drawGeese(ctx, sec, env, y) {
  const { sin, cos, round, PI, min, max } = Math;
  const t = (sec + 12) % 24;
  const clamp = a => min(1, max(0, a));
  const pause = start => min(1.6, max(0, t - start));
  const distance = 38 * (t - pause(6.8) - pause(15.6));
  const x = distance - 34;
  if (x < -24 || x > 725) return;

  const shade = min(1, env.night + 0.32 * env.storm);
  const color = (r, g, b) => 'rgb(' + [
    r * (1 - 0.58 * shade), g * (1 - 0.49 * shade - 0.06 * env.dusk),
    b * (1 - 0.32 * shade - 0.17 * env.dusk),
  ].map(round).join(',') + ')';
  const ink = color(51, 46, 58), beak = color(252, 144, 48);
  const white = color(255, 252, 231), blue = color(184, 193, 207);
  const gold = color(255, 223, 113), amber = color(217, 145, 58);
  function bar(c, u, v, w, h = 1) {
    ctx.fillStyle = c;
    ctx.fillRect(round(u), round(v), w, h);
  }

  function bird(i, lag) {
    const young = i !== 0;
    const d = distance - lag;
    const phase = (d / (young ? 9 : 15) + i * 0.31) % 1;
    const step = sin(phase * 2 * PI);
    const stopped = pause(6.8) % 1.6 || pause(15.6) % 1.6;
    const bend = clamp(min(stopped, 1.6 - stopped) * 3.1);
    ctx.save();
    ctx.translate(round(x - lag - [0, 28, 48][i]), round(y) - [0, 2, 0][i]);
    bar('#25193342', young ? -6 : -11, -1, young ? 11 : 21, 2);
    bar('#25193338', young ? -4 : -7, 0, young ? 8 : 14, 2);
    for (const side of [-1, 1]) {
      const toe = side * (1 + cos(phase * 2 * PI) * (young ? 1.7 : 3));
      const lift = round(max(0, side * step) * (young ? 1 : 2) * (1 - bend));
      bar(ink, toe, young ? -3 : -5, 1, (young ? 3 : 5) - lift);
      bar(ink, toe - 1, -lift, young ? 3 : 4);
      bar(beak, toe, -1 - lift, young ? 2 : 3);
    }
    ctx.translate(0, round(Math.abs(step) * (1 - bend)));
    if (young) {
      bar(ink, -5, -7, 9, 3);
      bar(ink, -4, -8, 8, 5);
      bar(ink, -3, -9, 6, 7);
      bar(gold, -4, -7, 7, 3);
      bar(amber, -3, -5, 5, 2);
      bar(white, -3, -7, 3);
      const h = -13 + round(bend * (4 + sin(t * 15 + i)));
      bar(ink, 0, h + 1, 7, 5);
      bar(ink, 1, h, 5, 7);
      bar(gold, 1, h + 2, 5, 3);
      bar(gold, 2, h + 1, 3, 5);
      bar(ink, 4, h + 2, 1);
      bar(beak, 6, h + 4, 3);
    } else {
      // The neck pivots at the breast. A short nod brings the bill to the ground.
      const angle = 0.06 * step + bend * (2.14 + 0.12 * sin(15 * t));
      const headX = round(6 + 11 * sin(angle)), headY = round(-11 - 11 * cos(angle));
      for (const border of [1, 0]) {
        for (let j = 0; j <= 11; j++) {
          const f = j / 11;
          bar(border ? ink : white, 5 + (headX - 6) * f - border - sin(f * PI),
            -12 + (headY + 11) * f - border, 3 + 2 * border, 3 + 2 * border);
        }
      }
      bar(ink, -10, -12, 19, 6);
      bar(ink, -9, -13, 17, 8);
      bar(ink, -7, -14, 14, 10);
      bar(ink, -6, -4, 11);
      bar(ink, -12, -14, 3, 3);
      bar(white, -9, -11, 17, 4);
      bar(white, -8, -12, 15, 6);
      bar(white, -6, -13, 12, 8);
      bar(white, 5, -14, 2, 4);
      bar(blue, -6, -5, 11);
      bar(white, -11, -13, 3);
      bar(blue, -10, -12, 3);
      bar(blue, -7, -9, 9);
      bar(blue, -4, -8, 4);
      bar(ink, -6, -10, 4);
      bar(ink, 0, -10, 3);
      bar(ink, headX - 2, headY - 3, 6, 6);
      bar(ink, headX - 3, headY - 2, 8, 4);
      bar(white, headX - 2, headY - 1, 6, 2);
      bar(white, headX - 1, headY - 2, 4, 4);
      bar(ink, headX + 2, headY - 1, 1);
      bar(ink, headX + 4, headY + 1 + bend, 5, 2);
      bar(white, headX, headY + 2, 2);
      bar(beak, headX + 4, headY + bend, 4, 2);
      bar(beak, headX + 7, headY + 1 + bend, 2);
    }
    ctx.restore();
  }
  // The last chick lingers briefly, then runs to rejoin the group.
  const lag = start => 15 * (clamp((t - start) / 0.5) - clamp((t - start - 0.5) / 0.9));
  bird(1, 3 * sin(distance / 19));
  bird(2, lag(10.9) + lag(18.4) + 2 * sin(distance / 13));
  bird(0, 0);
}
