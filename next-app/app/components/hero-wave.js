const vertexSource = `
  precision highp float;
  attribute vec2 aPoint;
  uniform vec2 uAspect;
  uniform vec2 uPointer;
  uniform vec4 uScene;
  uniform float uTime;
  varying vec3 vSurface;
  varying float vLight;

  void main() {
    float x = aPoint.x;
    float z = aPoint.y;
    float wings = smoothstep(.45, 5.5, abs(x));
    float phase = uTime * .207;
    float terrain = sin(x * .74 + z * .71 + phase) * .64
      + cos(x * .37 - z * 1.13 - phase * .71) * .31
      + sin(z * .42 + x * 1.17 + phase * .51) * .22;
    float crest = exp(-pow((abs(x) - 4.2 + sin(z * .6 + phase) * .8) * .38, 2.0));
    float swell = mix(.72, 1.12, smoothstep(-6.0, 7.0, x));
    float y = (terrain + wings * crest * swell) * uScene.y;
    float pitch = .34 + uPointer.y * .027;
    float yaw = uPointer.x * .043;
    float screenX = cos(yaw) * x + sin(yaw) * z;
    float depth = cos(yaw) * z - sin(yaw) * x;
    float cameraY = cos(pitch) * y + sin(pitch) * depth;
    float cameraZ = 10.5 - cos(pitch) * depth + sin(pitch) * y;
    vSurface = vec3(x, z, cameraZ);
    vLight = terrain;
    gl_Position = vec4(screenX * uAspect.x * 1.65 + uScene.z * cameraZ,
      cameraY * uAspect.y * 1.65 + uScene.w * cameraZ, cameraZ - 2.0, cameraZ);
  }
`;

const fragmentSource = `
  precision highp float;
  uniform float uTime;
  uniform vec4 uScene;
  varying vec3 vSurface;
  varying float vLight;

  void main() {
    float x = vSurface.x;
    float z = vSurface.y;
    float atmospheric = exp(-max(0.0, vSurface.z - 5.5) * .082);
    float edges = (1.0 - smoothstep(7.3, 12.0, abs(x)))
      * smoothstep(-10.0, -6.8, z) * (1.0 - smoothstep(2.5, 5.2, z));
    float valley = mix(.10, 1.0, smoothstep(.5, 3.8, abs(x)));
    float reflection = sin(x * .48 - z * .52 - uTime * .29) * .5 + .5;
    float shimmer = pow(reflection, 12.0) * (.32 + .68 * smoothstep(-.5, .78, vLight));
    float fine = .76 + .24 * cos(z * 8.0);
    vec3 graphite = vec3(.51, .53, .55);
    vec3 gold = vec3(.91, .76, .50);
    gl_FragColor = vec4(mix(graphite, gold, shimmer * .82),
      edges * valley * atmospheric * fine * uScene.x * (.59 + .95 * shimmer));
  }
`;

// Opacity, displacement, horizontal offset and elevation for the same surface.
const compositions = {
  home: [.73, 1.11, 0, -.09],
  about: [.19, .69, .51, -.26],
  projects: [.24, .07, .34, -.18],
  "tech-stack": [.14, .30, -.48, -.50],
  experience: [.10, .41, -.72, -.20],
  certificates: [.12, .67, .18, -.38],
  contact: [.30, .38, 0, -.14],
};

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function mountHeroWave(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, depth: false, powerPreference: "low-power" });
  if (!gl) return () => {};
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (vertex && fragment) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  if (vertex) gl.deleteShader(vertex);
  if (fragment) gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return () => {};
  }

  const main = canvas.closest("main");
  const sections = [...main.querySelectorAll("section[id]")].filter(section => compositions[section.id]);
  const geometry = gl.createBuffer();
  const locations = Object.fromEntries(["uAspect", "uPointer", "uScene", "uTime"].map(name => [name, gl.getUniformLocation(program, name)]));
  const point = gl.getAttribLocation(program, "aPoint");
  const scene = new Float32Array(compositions.home);
  const goal = new Float32Array(scene);
  let ranges = [];
  let count = 0;
  let frame = 0;
  let time = 3;
  let previous = 0;
  let lastRender = 0;
  let mobile;
  let visible = true;
  let lost = false;
  let pointerX = 0;
  let pointerY = 0;
  let x = 0;
  let y = 0;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, geometry);
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function resize() {
    if (lost) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const compact = width < 760;
    const dpr = Math.min(devicePixelRatio || 1, compact ? 1.15 : 1.5);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(locations.uAspect, Math.min(1.12, height / width), 1);
    if (compact !== mobile) {
      mobile = compact;
      const rows = mobile ? 48 : 83;
      const samples = mobile ? 72 : 130;
      const points = [];
      for (let row = 0; row < rows; row++) {
        const z = -10 + 15.2 * row / (rows - 1);
        for (let sample = 0; sample < samples - 1; sample++) {
          points.push(-12 + 24 * sample / (samples - 1), z,
            -12 + 24 * (sample + 1) / (samples - 1), z);
        }
      }
      count = points.length / 2;
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    }
    ranges = sections.map(section => ({ top: section.offsetTop, profile: compositions[section.id] }));
    render();
  }

  function render() {
    const position = scrollY + innerHeight * .38;
    const next = ranges.findIndex(range => range.top > position);
    if (next <= 0) goal.set(next === -1 && ranges.length ? ranges.at(-1).profile : compositions.home);
    else {
      const start = ranges[next - 1];
      const end = ranges[next];
      const blend = Math.max(0, Math.min(1, (position - end.top + innerHeight * .62) / (innerHeight * .62)));
      const eased = blend * blend * (3 - 2 * blend);
      for (let i = 0; i < 4; i++) goal[i] = start.profile[i] + (end.profile[i] - start.profile[i]) * eased;
    }
    for (let i = 0; i < 4; i++) scene[i] += (goal[i] - scene[i]) * .075;
    x += (pointerX - x) * .065;
    y += (pointerY - y) * .065;
    gl.uniform4fv(locations.uScene, scene);
    gl.uniform2f(locations.uPointer, x, y);
    gl.uniform1f(locations.uTime, time);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.LINES, 0, count);
  }

  function running() {
    return visible && !lost && !document.hidden && !main.hasAttribute("data-motion-paused");
  }

  function tick(now) {
    frame = 0;
    if (!running()) return;
    time += Math.min(50, now - previous) / 1000;
    previous = now;
    if (now - lastRender >= (mobile ? 39 : 28)) {
      render();
      lastRender = now;
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (running() && !frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!running() && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function move(event) {
    if (event.pointerType !== "mouse" || main.hasAttribute("data-motion-paused")) return;
    pointerX = event.clientX / innerWidth * 2 - 1;
    pointerY = event.clientY / innerHeight * 2 - 1;
    main.style.setProperty("--mark-x", `${pointerX * 2.4}deg`);
    main.style.setProperty("--mark-y", `${-pointerY * 2.4}deg`);
  }

  function contextLost() {
    lost = true;
    canvas.removeAttribute("data-ready");
    sync();
  }

  const size = new ResizeObserver(resize);
  const pause = new MutationObserver(sync);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  size.observe(document.documentElement);
  pause.observe(main, { attributeFilter: ["data-motion-paused"] });
  intersection.observe(main);
  document.addEventListener("visibilitychange", sync);
  main.addEventListener("pointermove", move, { passive: true });
  canvas.addEventListener("webglcontextlost", contextLost);
  resize();
  canvas.dataset.ready = "";
  sync();

  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    pause.disconnect();
    intersection.disconnect();
    document.removeEventListener("visibilitychange", sync);
    main.removeEventListener("pointermove", move);
    canvas.removeEventListener("webglcontextlost", contextLost);
    gl.deleteBuffer(geometry);
    gl.deleteProgram(program);
    canvas.removeAttribute("data-ready");
  };
}
