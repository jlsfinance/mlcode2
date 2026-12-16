window.makePankhuriGarden = function(constrained) {
  const stage = document.querySelector('#stage');
  const drift = stage.querySelector('.drift');
  const canvas = document.getElementById('birds');
  const ctx = canvas.getContext('2d');
  const sprite = new Image();
  sprite.src = 'assets/udai-birds.webp';
  // Rose petals begin at the two vines and occasionally cross the courtyard.
  const petalPositions = [6,91,77,14,85,30,96,19,10,66,89,5,41,72,97,12];
  petalPositions.forEach((x, index) => {
    const piece = document.createElement('i');
    const foreground = index % 4 === 0;
    const size = foreground ? 13 : 5 + (index * 7) % 6;
    const seconds = foreground ? 10.9 : 13 + (index * 3.72) % 7;
    const breeze = (x < 50 ? 1 : -1) * (4 + index % 6);
    piece.style.setProperty('--x', x + '%');
    piece.style.setProperty('--size', size + 'px');
    piece.style.setProperty('--fall',seconds + 's');
    piece.style.setProperty('--delay',-(.07 + index * .312) % 1 * seconds + 's');
    piece.style.setProperty('--breeze',breeze + 'cqw');
    piece.style.setProperty('--soften',foreground ? 'blur(.75px) saturate(1.18)' : 'saturate(.92)');
    drift.append(piece);
  });
  const birds = [
    {lag:0,    row:1, phase:.13, size:1,    rise:.05},
    {lag:.068, row:0, phase:.28, size:.84,  rise:.18},
    {lag:.117, row:2, phase:.63, size:.68,  rise:-.08},
    {lag:0,    row:0, phase:.74, size:.59,  rise:.15, far:true},
    {lag:.058, row:2, phase:.41, size:.64,  rise:.29, far:true}
  ];
  let width, height, horizon, clearance, top, strip;
  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    const density = Math.min(devicePixelRatio, constrained ? 1.5 : 2);
    // Extend the open sky for a tall phone; preserve the couple's proportions.
    const imageHeight = Math.min(width * 1672 / 940, height * 1.075);
    horizon = height - imageHeight * .514;
    stage.style.setProperty('--picture-height',imageHeight + 'px');
    const inscription = stage.querySelector('.blessing');
    const y = Math.max(height * .042, (horizon - inscription.offsetHeight) * .38);
    stage.style.setProperty('--title-y',y + 'px');
    clearance = Math.min(horizon - 12, y + inscription.offsetHeight + 10);
    // Birds only cross the open sky between the inscription and the skyline.
    const pad = Math.ceil(Math.min(width * .055, height * .029));
    top = Math.floor(clearance) - pad;
    strip = Math.ceil(horizon) + pad - top;
    canvas.style.top = top + 'px';
    canvas.style.height = strip + 'px';
    const w = Math.round(width * density), h = Math.round(strip * density);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(density, 0, 0, density, 0, -top * density);
  }
  function draw(seconds) {
    if (!sprite.naturalWidth || !ctx) return;
    ctx.clearRect(0,top,width,strip);
    for (const bird of birds) {
      const distance = bird.far ? 24 : 16.4;
      const phase = (seconds / distance + (bird.far ? .35 : .61) - bird.lag + 1) % 1;
      const x = (bird.far ? 1 - phase : phase) * 1.40 - .2;
      if (x < -.06 || x > 1.06) continue;
      const beat = (seconds + bird.phase * 5.3) % 2.4;
      const frame = beat < 1.5 ? Math.floor(beat / .375 * 6) % 6 : 2;
      const size = Math.min(width * .055, height * .029) * bird.size;
      const rise = .38 + bird.rise + .14 * Math.sin(phase * 7.5) + .06 * Math.sin(seconds * .95 + bird.phase);
      const y = clearance + (horizon - clearance) * rise;
      ctx.save();
      ctx.translate(x * width,y);
      ctx.scale(bird.far ? -1 : 1,1);
      ctx.rotate(Math.cos(phase * Math.PI * 2) * .095);
      ctx.globalAlpha = bird.far ? .56 : .78;
      ctx.drawImage(sprite,frame * 96,bird.row * 98,96,98,-size/2,-size/2,size,size*98/96);
      ctx.restore();
    }
  }
  return {draw,resize};
};
