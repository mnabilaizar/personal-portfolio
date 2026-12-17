// Project two ruled surfaces into a single canvas. Depth scales the field
// toward the horizon while lateral waves bend the rows independently.
export function mountHeroWave(canvas) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  const hero = canvas.closest("section");
  const main = canvas.closest("main");
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let width = 0;
  let height = 0;
  let compact = false;
  let frame = 0;
  let lastFrame = 0;
  let phase = 3;
  let visible = false;
  let palettes;

  function draw() {
    context.clearRect(0, 0, width, height);
    const rows = compact ? 22 : 37;
    const samples = compact ? 42 : 75;
    for (const [index, side] of [-1, 1].entries()) {
      for (let row = 0; row < rows; row++) {
        const v = row / (rows - 1);
        const gold = row === 5 || row === rows - 9 || row % 13 === 0;
        context.strokeStyle = palettes[index][gold ? 1 : 0];
        context.globalAlpha = (gold ? .62 : .42) + .36 * Math.sin(Math.PI * v)
          + (gold ? side * pointer.x * .12 : 0);
        context.lineWidth = gold ? 1.03 : .58 + v * .29;
        context.beginPath();
        for (let sample = 0; sample <= samples; sample++) {
          const u = sample / samples;
          const depth = 1.52 * (1 - u) + v * .28;
          const perspective = 1 / (.70 + depth);
          const fold = Math.sin(u * 7.4 + v * 2.7 - phase * .48 + side * .73);
          const ripple = Math.sin(u * 13.5 - v * 5 + phase * .31 + side * 1.4);
          const lift = Math.sin(u * 3 - v * 2 + phase * .34 + index) * .043;
          const lateral = .105 + .72 * u + (.041 * fold + .016 * ripple) * u;
          const elevation = (.075 + (v - .48) * .39 + .084 * fold + .027 * ripple + lift) * Math.pow(u, .65);
          const camera = pointer.x * .045;
          const x = width * (.5 + (side * lateral + camera * depth) * perspective);
          const y = height * (.45 + (elevation + pointer.y * .028 * depth) * perspective);
          if (sample === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.stroke();
      }
    }
    context.globalAlpha = 1;
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    compact = width < 760;
    const ratio = Math.min(devicePixelRatio || 1, compact ? 1.15 : 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    palettes = [-1, 1].map(side => ["178,184,187", "218,185,115"].map(color => {
      const gradient = context.createLinearGradient(width / 2, height * .46, width * (side < 0 ? .02 : .98), height * .50);
      gradient.addColorStop(0, `rgba(${color},0)`);
      gradient.addColorStop(.30, `rgba(${color},.21)`);
      gradient.addColorStop(.63, `rgba(${color},.52)`);
      gradient.addColorStop(1, `rgba(${color},.09)`);
      return gradient;
    }));
    draw();
  }

  function tick(now) {
    frame = 0;
    const elapsed = now - lastFrame;
    if (elapsed >= (compact ? 40 : 30)) {
      phase += Math.min(elapsed, 50) / 1000;
      lastFrame = now;
      pointer.x += (pointer.targetX - pointer.x) * .065;
      pointer.y += (pointer.targetY - pointer.y) * .065;
      draw();
    }
    if (shouldRun()) frame = requestAnimationFrame(tick);
  }

  function shouldRun() {
    return visible && !document.hidden && !main.hasAttribute("data-motion-paused");
  }

  function sync() {
    if (shouldRun() && !frame) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun() && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function move(event) {
    if (event.pointerType !== "mouse") return;
    const bounds = hero.getBoundingClientRect();
    pointer.targetX = Math.max(-1, Math.min(1, 2 * (event.clientX - bounds.left) / width - 1));
    pointer.targetY = Math.max(-1, Math.min(1, 2 * (event.clientY - bounds.top) / height - 1));
  }

  function reset() {
    pointer.targetX = 0;
    pointer.targetY = 0;
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: .09 });
  const size = new ResizeObserver(resize);
  const settings = new MutationObserver(sync);
  intersection.observe(hero);
  size.observe(canvas);
  settings.observe(main, { attributeFilter: ["data-motion-paused"] });
  document.addEventListener("visibilitychange", sync);
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerleave", reset);
  return () => {
    cancelAnimationFrame(frame);
    intersection.disconnect();
    size.disconnect();
    settings.disconnect();
    document.removeEventListener("visibilitychange", sync);
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerleave", reset);
    context.clearRect(0, 0, width, height);
  };
}
