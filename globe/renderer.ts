import { sunlight } from "../util/sun";
import { atlas } from "./atlas";
import {
  clamp,
  vector,
  interpolate,
  rad,
  type View,
  type Route,
  type Trail,
  type Point,
} from "./camera";

type Run = {
  latitude: number;
  start: number;
  end: number;
  delta: number;
  sine: number;
  cosine: number;
  y: number;
  ring: number;
};
type Tile = {
  center: Point;
  runs: { first: number; end: number; visited: number; run: Run }[];
};
type Land = {
  bands: number;
  layers: Run[][];
  buffer: WebGLBuffer | null;
  tiles: { center: Point; start: number; count: number }[];
};
type Scene = {
  view: View;
  flight: Route | null;
  trail: Trail[];
  paused: boolean;
  drag: boolean;
  elapsed: number;
  selected: number;
  arrival: number;
};
export function createRenderer(
  stops: { name: string; point: Point }[],
  countryCodes: Set<string>,
  schedule: () => void,
) {
  const canvas = document.querySelector<HTMLCanvasElement>("#globe")!,
    sea = document.querySelector<HTMLCanvasElement>("#sea")!;
  const overlay = canvas.getContext("2d")!,
    oceanLayer = sea.getContext("2d")!;
  let ctx = overlay;
  const { cos, sin, asin, atan2, hypot, PI, min, max, abs } = Math;
  let width = 0,
    height = 0,
    cx = 0,
    cy = 0,
    base = 0,
    r = 1,
    lon = 0,
    lat = 0,
    zoom = 1,
    sl = 0,
    cl = 0,
    sa = 0,
    ca = 0;
  let flight: Route | null = null,
    drag = false,
    paused = false,
    selected = 0,
    elapsed = 0,
    arrival = -1;
  let pins: { x: number; y: number; i: number; px: number; py: number }[] = [];
  let quality = 1,
    motionQuality = 1,
    slow = 0,
    fast = 0;
  // Natural Earth 1:50m admin-0 boundaries, sampled into country-coded latitude runs.
  // Each record has a three-letter country code, a run count, then row/start/end triples.
  function decodeMap(bands: number, encoded: string): Land {
    const data = new DataView(
      Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)).buffer,
    );
    const layers: Run[][] = [[], []];
    let offset = 0;
    function next() {
      offset += 2;
      return data.getUint16(offset - 2, true);
    }
    while (offset < data.byteLength) {
      const code = String.fromCharCode(
        data.getUint8(offset),
        data.getUint8(offset + 1),
        data.getUint8(offset + 2),
      );
      offset += 3;
      const layer = layers[Number(countryCodes.has(code))];
      for (let n = next(); n > 0; n--) {
        const row = next(),
          start = next(),
          end = next();
        const latitude = ((row + 0.5) / bands - 0.5) * PI,
          count = Math.round(2 * bands * cos(latitude));
        const delta = (2 * PI) / count;
        layer.push({
          latitude,
          start,
          end,
          delta,
          sine: sin(delta),
          cosine: cos(delta),
          y: sin(latitude),
          ring: cos(latitude),
        });
      }
    }
    return { layers, bands, buffer: null, tiles: [] };
  }

  const maps = atlas.map((data, index) => decodeMap(300 * 2 ** index, data));
  // Draw the land as point sprites. Skip whole latitude runs outside the visible cap.
  const surface = document.querySelector<HTMLCanvasElement>("#land")!;
  const gl = surface.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
  });
  let program: WebGLProgram,
    uniforms: Record<string, WebGLUniformLocation | null>,
    ready = false;
  // Upload unit sphere positions once per detail level, then rotate in the shader.
  function uploadLand(map: Land) {
    if (!gl) return;
    // Group dots into 15° tiles so a close-up skips distant continents.
    const tiles = new Map<number, Tile>();
    const step = PI / 12;
    let count = 0;
    for (const [visited, layer] of map.layers.entries()) {
      for (const run of layer) {
        const row = Math.floor(run.latitude / step);
        let first = run.start;
        while (first < run.end) {
          const col = Math.floor((first * run.delta) / step);
          const key = row * 24 + col;
          if (!tiles.has(key))
            tiles.set(key, {
              center: vector((col + 0.5) * step - PI, (row + 0.5) * step),
              runs: [],
            });
          const end = min(
            run.end,
            max(first + 1, Math.ceil(((col + 1) * step) / run.delta)),
          );
          tiles.get(key)!.runs.push({ first, end, visited, run });
          count += end - first;
          first = end;
        }
      }
    }
    const points = new Float32Array(count * 4);
    let i = 0;
    map.tiles = [];
    for (const { center, runs } of tiles.values()) {
      const start = i / 4;
      for (const { first, end, visited, run } of runs) {
        for (let j = first; j < end; j++) {
          const a = j * run.delta - PI;
          points[i++] = sin(a) * run.ring;
          points[i++] = run.y;
          points[i++] = cos(a) * run.ring;
          points[i++] = visited;
        }
      }
      map.tiles.push({ center, start, count: i / 4 - start });
    }
    map.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, map.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  }
  function setupLand() {
    if (!gl) return;
    program = gl.createProgram()!;
    function shader(type: number, source: string) {
      if (!gl) return;
      const stage = gl.createShader(type)!;
      gl.shaderSource(stage, source);
      gl.compileShader(stage);
      gl.attachShader(program, stage);
      gl.deleteShader(stage);
    }
    shader(
      gl.VERTEX_SHADER,
      `#version 300 es
layout(location=0) in vec4 point;
uniform vec4 viewport;
uniform float radius;
uniform float density;
uniform vec4 rotation;
uniform vec3 sun;
out vec3 tint;
out float size;
void main(){
 float front=dot(point.xz,rotation.xy);
 float depth=front*rotation.w+point.y*rotation.z;
 if(depth<=0.){gl_Position=vec4(2.,2.,0.,1.); gl_PointSize=1.; return;}
 vec2 pos=vec2(point.x*rotation.y-point.z*rotation.x,front*rotation.z-point.y*rotation.w);
 vec2 xy=pos*radius+viewport.zw;
 gl_Position=vec4((xy/viewport.xy*2.-1.)*vec2(1.,-1.),0.,1.);
 size=(.48+.52*depth)*density;
 gl_PointSize=ceil(size)+2.;
 float light=dot(point.xyz,sun);
 float day=smoothstep(-.15,.15,light);
 float shade=clamp(.57-.24*light-.14*depth,0.,1.);
 vec3 pale=mix(vec3(.71,.83,.99),vec3(.99,.94,.87),point.w);
 vec3 mid=mix(vec3(.47,.62,.91),vec3(1.,.82,.63),point.w);
 vec3 deep=mix(vec3(.29,.40,.75),vec3(1.,.57,.44),point.w);
 tint=mix(mix(pale,mid,min(shade*2.,1.)),deep,max(0.,shade*2.-1.));
 tint*=mix(vec3(.66,.73,.88),vec3(1.),day);
}`,
    );
    shader(
      gl.FRAGMENT_SHADER,
      `#version 300 es
precision highp float;
in vec3 tint;
in float size;
uniform float opacity;
out vec4 color;
void main(){
 float d=length(gl_PointCoord-.5)*(ceil(size)+2.);
 float alpha=clamp(.55*size+.5-d,0.,1.);
 color=vec4(tint*alpha,alpha)*opacity;
}`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      ready = false;
      return;
    }
    ready = true;
    gl.useProgram(program);
    uniforms = {};
    for (const name of [
      "viewport",
      "rotation",
      "radius",
      "density",
      "opacity",
      "sun",
    ])
      uniforms[name] = gl.getUniformLocation(program, name);
    for (const map of maps) map.buffer = null;
    gl.enableVertexAttribArray(0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  setupLand();
  surface.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    ready = false;
    cachedView = "";
    schedule();
  });
  surface.addEventListener("webglcontextrestored", () => {
    setupLand();
    cachedView = "";
    schedule();
  });
  function dots() {
    const gpu = ready && gl && !gl.isContextLost();
    const level = clamp(Math.log2(r / 300), 0, 2);
    const low = Math.floor(level);
    const mix = clamp((level - low - 0.17) / 0.66, 0, 1);
    const weight = mix * mix * (3 - 2 * mix);
    if (gpu) {
      gl.viewport(0, 0, surface.width, surface.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(uniforms.viewport, width, height, cx, cy);
      gl.uniform4f(uniforms.rotation, sl, cl, sa, ca);
      gl.uniform1f(uniforms.radius, r);
      gl.uniform3fv(uniforms.sun, sun);
      if (weight < 1) drawLand(maps[low], 1 - weight);
      if (weight > 0) drawLand(maps[low + 1], weight);
    } else drawFallback(maps[Math.round(level)]);
  }
  function drawLand(map: Land, opacity: number) {
    if (!gl) return;
    if (!map.buffer) uploadLand(map);
    gl.bindBuffer(gl.ARRAY_BUFFER, map.buffer);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.uniform1f(uniforms.opacity, opacity);
    gl.uniform1f(
      uniforms.density,
      (r * 2.07 * surface.width) / (width * map.bands),
    );
    const margin = r * 0.19 + 8;
    let start = 0,
      count = 0;
    for (const tile of map.tiles) {
      const [x, y, z] = project(tile.center);
      if (
        z < -0.19 ||
        x * r + cx < -margin ||
        x * r + cx > width + margin ||
        y * r + cy < -margin ||
        y * r + cy > height + margin
      )
        continue;
      if (start + count !== tile.start) {
        if (count) gl.drawArrays(gl.POINTS, start, count);
        start = tile.start;
        count = 0;
      }
      count += tile.count;
    }
    if (count) gl.drawArrays(gl.POINTS, start, count);
  }
  function drawFallback({ bands, layers }: Land) {
    const range = asin(
      min(1, hypot(max(cx, width - cx), max(cy, height - cy)) / r),
    );
    const cutoff = cos(range);
    for (let visited = 0; visited < 2; visited++) {
      ctx.fillStyle = visited ? "#ffd0a0" : "#88aaf5";
      for (const run of layers[visited]) {
        if (abs(run.latitude - lat) > range) continue;
        const { y, ring, start, end, delta, sine, cosine } = run;
        const middle = (start + end - 1) * 0.5 * delta - PI - lon;
        const closest = max(
          0,
          abs(atan2(sin(middle), cos(middle))) - (end - start) * 0.5 * delta,
        );
        if (ring * cos(closest) * ca + y * sa < cutoff) continue;
        const first = start * delta - PI - lon;
        let x = sin(first) * ring,
          front = cos(first) * ring;
        for (let j = start; j < end; j++) {
          const z = front * ca + y * sa,
            px = x * r,
            py = (front * sa - y * ca) * r;
          const nextX = x * cosine + front * sine;
          front = front * cosine - x * sine;
          x = nextX;
          if (
            z <= 0 ||
            px + cx < -8 ||
            px + cx > width + 8 ||
            py + cy < -8 ||
            py + cy > height + 8
          )
            continue;
          const size = ((r * 2.07) / bands) * (0.48 + 0.52 * z);
          ctx.fillRect(px - size / 2, py - size / 2, size, size);
        }
      }
    }
  }
  const grid: Point[][] = [];
  for (let i = -165; i <= 180; i += 15)
    grid.push(
      Array.from({ length: 91 }, (_, j) => vector(i * rad, (2 * j - 90) * rad)),
    );
  for (let i = -75; i <= 75; i += 15)
    grid.push(
      Array.from({ length: 181 }, (_, j) =>
        vector((2 * j - 180) * rad, i * rad),
      ),
    );
  const stars = Array.from({ length: 650 }, () => [
    Math.random(),
    Math.random(),
    Math.random(),
  ]);

  // Change only the map resolution. Pin labels and route outlines stay sharp.
  function setResolution() {
    const ratio = min(
      devicePixelRatio,
      3,
      Math.sqrt(5600000 / (width * height)),
    );
    for (const layer of [sea, surface]) {
      layer.width = Math.round(width * ratio * quality);
      layer.height = Math.round(height * ratio * quality);
    }
    oceanLayer.setTransform(sea.width / width, 0, 0, sea.height / height, 0, 0);
    cachedView = "";
  }
  function adapt(ms: number, moving: boolean) {
    if (moving) {
      slow = ms > 22 ? slow + 1 : max(0, slow - 1);
      fast = ms < 18 ? fast + 1 : 0;
      if (slow >= 5 || fast >= 75) {
        motionQuality = clamp(
          motionQuality + (slow >= 5 ? -0.15 : 0.1),
          0.5,
          1,
        );
        slow = fast = 0;
      }
    } else slow = 0;
    const next = moving ? motionQuality : 1;
    if (next !== quality) {
      quality = next;
      setResolution();
    }
  }
  const starPaths: Path2D[] = [];
  function resize() {
    motionQuality = min(1, 1.8 / devicePixelRatio);
    width = max(1, canvas.clientWidth);
    height = max(1, canvas.clientHeight);
    for (let i = 0; i < 6; i++) starPaths[i] = new Path2D();
    for (const [x, y, size] of stars) {
      const path = starPaths[Math.floor(size * 6)];
      path.moveTo(x * width + size * 0.95, y * height);
      path.arc(x * width, y * height, size * 0.95, 0, 2 * PI);
    }
    const ratio = min(
      devicePixelRatio,
      2,
      Math.sqrt(6800000 / (width * height)),
    );
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    overlay.setTransform(
      canvas.width / width,
      0,
      0,
      canvas.height / height,
      0,
      0,
    );
    setResolution();
    if (height <= 570 && width >= 500 && width > height) {
      cx = width * 0.725;
      cy = height * 0.4;
      base = min(width * 0.19, height * 0.25);
      return;
    }
    const mobile = width <= height || width <= 800;
    cx = width * (mobile ? 0.5 : 0.68);
    cy = height * (mobile ? 0.358 : 0.424);
    base = mobile
      ? min(width * 0.385, height * 0.16)
      : min(width * 0.277, height * 0.326);
  }
  function project([x, y, z]: Point): Point {
    const front = x * sl + z * cl;
    return [x * cl - z * sl, front * sa - y * ca, front * ca + y * sa];
  }
  function circle(
    x: number,
    y: number,
    size: number,
    color: string | CanvasGradient,
  ) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, 2 * PI);
    ctx.fill();
  }
  let sun: Point;
  let sunMinute = -1;
  // The visible half of the day/night boundary projects to a half ellipse.
  // Feather its edge with a few translucent passes on the cached ocean layer.
  function night(x: number, y: number, depth: number) {
    ctx.save();
    ctx.rotate(atan2(y, x));
    ctx.fillStyle = "rgba(2, 8, 36, .085)";
    for (let i = -2; i <= 2; i++) {
      const d = clamp(depth + i * 0.045 * (1 - depth * depth), -1, 1);
      ctx.beginPath();
      ctx.arc(0, 0, r, PI / 2, 1.5 * PI);
      ctx.ellipse(0, 0, r * abs(d), r, 0, -PI / 2, PI / 2, d > 0);
      ctx.fill();
    }
    ctx.restore();
  }
  function globe() {
    const halo = ctx.createRadialGradient(0, 0, r * 0.96, 0, 0, 1.34 * r);
    halo.addColorStop(0, "#709aff74");
    halo.addColorStop(0.22, "#557fff30");
    halo.addColorStop(1, "#2846ad00");
    circle(0, 0, r * 1.34, halo);
    const [sunX, sunY, sunZ] = project(sun);
    const ocean = ctx.createRadialGradient(
      r * 0.68 * sunX,
      r * 0.68 * sunY,
      0,
      0,
      0,
      r,
    );
    ocean.addColorStop(0, "#395cae");
    ocean.addColorStop(0.56, "#152c65");
    ocean.addColorStop(0.93, "#081739");
    ocean.addColorStop(1, "#152e6b");
    circle(0, 0, r, ocean);
    ctx.strokeStyle = "#a4caff33";
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    for (const line of grid) {
      let visible = false;
      for (const v of line) {
        const [x, y, z] = project(v);
        if (z > 0) {
          if (visible) ctx.lineTo(x * r, y * r);
          else ctx.moveTo(x * r, y * r);
        }
        visible = z > 0;
      }
    }
    ctx.stroke();
    dots();
    night(sunX, sunY, sunZ);
    const rim = ctx.createRadialGradient(0, 0, 0.89 * r, 0, 0, r);
    rim.addColorStop(0, "#97ccff00");
    rim.addColorStop(0.84, "#82adff35");
    rim.addColorStop(1, "#bcdfffaa");
    circle(0, 0, r, rim);
  }
  function beacon() {
    const [x, y, z] = project(stops[selected].point);
    if (z < 0) return;
    ctx.save();
    ctx.translate(x * r, y * r);
    const age = elapsed - arrival;
    if (!paused && age >= 0 && age < 0.84) {
      for (const delay of [0, 0.16]) {
        const t = (age - delay) / 0.68;
        if (t < 0 || t >= 1) continue;
        ctx.strokeStyle = "rgba(255,207,162," + 0.8 * (1 - t) ** 2 + ")";
        ctx.lineWidth = 2 - t;
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          8 + 38 * t,
          (8 + 38 * t) * z,
          atan2(y, x) + PI / 2,
          0,
          2 * PI,
        );
        ctx.stroke();
      }
    }
    const pulse = paused ? 0.45 : (elapsed % 2) / 2;
    ctx.strokeStyle = "rgba(255,160,112," + (1 - pulse) + ")";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, 0, 8 + 22 * pulse, 0, 2 * PI);
    ctx.stroke();
    ctx.shadowColor = "#ff693e";
    ctx.shadowBlur = 15;
    circle(0, 0, 8, "white");
    circle(0, 0, 5.5, "#ff6435");
    ctx.shadowBlur = 0;

    ctx.restore();
  }
  function plane(x: number, y: number, angle: number, bank = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(1, cos(bank));
    const fold = sin(bank) * 5;
    ctx.fillStyle = "#fff7e6";
    ctx.strokeStyle = "#815741";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(17, 0);
    ctx.lineTo(-12, -10);
    ctx.lineTo(-6, fold);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f4cfa2";
    ctx.beginPath();
    ctx.moveTo(17, 0);
    ctx.lineTo(-12, 10);
    ctx.lineTo(-6, fold);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, fold);
    ctx.lineTo(17, 0);
    ctx.stroke();
    ctx.restore();
  }
  function orbit() {
    const end = elapsed * 0.34 + 0.45;
    ctx.save();
    ctx.rotate(-0.39);
    const a = r * 1.15,
      b = r * 0.34;
    const edge = asin(Math.sqrt((a * a - r * r) / (a * a - b * b)));
    ctx.beginPath();
    ctx.ellipse(0, 0, a, b, 0, -edge, PI + edge);
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = "#cddaff88";
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.setLineDash([]);
    const t = end % (PI * 2);
    if (t <= PI + edge || t >= 2 * PI - edge)
      plane(
        a * cos(t),
        b * sin(t),
        atan2(b * cos(t), -a * sin(t)),
        0.65 * cos(t),
      );
    ctx.restore();
  }
  let hovered = -1;
  function hitPin(e: PointerEvent) {
    const x = e.clientX - cx,
      y = e.clientY - canvas.getBoundingClientRect().top - cy;
    let best = e.pointerType === "touch" ? 19 : 12,
      index = -1;
    for (const p of pins) {
      const distance = hypot(p.x - x, p.y - y);
      if (distance < best) {
        best = distance;
        index = p.i;
      }
    }
    return index;
  }
  function hover(index: number) {
    if (index === hovered) return;
    hovered = index;
    canvas.style.cursor = index < 0 ? "" : "pointer";
    schedule();
  }
  canvas.onpointerleave = () => hover(-1);
  function layoutPins() {
    pins = [];
    const seen = new Set();
    const order = [selected, ...stops.map((_, i) => i).reverse()];
    for (const i of order) {
      const stop = stops[i];
      if (seen.has(stop.name)) continue;
      seen.add(stop.name);
      const [x, y, z] = project(stop.point),
        px = x * r,
        py = y * r;
      if (
        z < 0.025 ||
        px + cx < 0 ||
        px + cx > width ||
        py + cy < 0 ||
        py + cy > height
      )
        continue;
      let dx = px,
        dy = py;
      for (
        let j = 0;
        j < 64 &&
        pins.some(
          (p) => hypot(p.x - dx, p.y - dy) < (p.i === selected ? 25 : 18),
        );
        j++
      ) {
        dx = px + cos(j * 2.4) * Math.sqrt(j + 1) * 11;
        dy = py + sin(j * 2.4) * Math.sqrt(j + 1) * 11;
      }

      pins.push({ x: dx, y: dy, px, py, i });
    }
  }
  function markers() {
    for (const { x, y, px, py } of pins) {
      if (x !== px || y !== py) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.strokeStyle = "#fff7dfad";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      circle(x, y, 5, "#152350");
      circle(x, y, 3.5, "#fff3dd");
    }
    if (!flight) beacon();
    const pin = pins.find((p) => p.i === hovered);
    if (pin && !flight && !drag) {
      ctx.save();
      ctx.font = "500 14px Helvetica Neue, Arial";
      const name = stops[pin.i].name,
        w = ctx.measureText(name).width + 24;
      const x = clamp(pin.x - w / 2, 12 - cx, width - cx - w - 12),
        y = pin.y > 30 - cy + 30 ? pin.y - 48 : pin.y + 14;
      circle(pin.x, pin.y, 5, "#ff995c");
      ctx.fillStyle = "#0b122af5";
      ctx.strokeStyle = "#90adff73";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, w, 31, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.fillText(name, x + 12, y + 20);
      ctx.restore();
    }
  }

  let paths = new WeakMap<Route, Path2D>();
  function arc(segment: Route, past = false) {
    const { origin, dest, angle, progress } = segment;
    function point(t: number): [number, number, boolean] {
      const [x, y, z] = project(interpolate(origin, dest, angle, t));
      const radius = r * (1 + min(0.21, angle * 0.2) * sin(PI * t));
      return [x * radius, y * radius, z >= 0 || hypot(x, y) * radius >= r];
    }
    let path = paths.get(segment);
    if (!path) {
      path = new Path2D();
      let draw = false;
      const steps = clamp(Math.ceil((angle * r) / 8), 20, 160);
      for (let i = 0; i <= steps; i++) {
        const [x, y, visible] = point((progress * i) / steps);
        if (visible) {
          if (draw) path.lineTo(x, y);
          else path.moveTo(x, y);
        }
        draw = visible;
      }
      if (past) paths.set(segment, path);
    }
    ctx.lineWidth = past ? 1.3 : 2.3;
    ctx.strokeStyle = past ? "#fff0d68c" : "#ff9b69";
    ctx.stroke(path);
    if (!past) {
      const [x, y, visible] = point(progress),
        [px, py] = point(progress - 0.005),
        [nx, ny] = point(progress + 0.005);
      const heading = atan2(y - py, x - px);
      const turn = atan2(ny - y, nx - x) - heading;
      if (visible)
        plane(
          x,
          y,
          heading,
          clamp(sin(turn) * 24, -0.82, 0.82) * sin(progress * PI),
        );
    }
  }
  let cachedView = "",
    pinView = "";
  function render(scene: Scene) {
    ({ lon, lat, zoom } = scene.view);
    ({ elapsed, arrival, selected, paused, flight, drag } = scene);
    const { trail } = scene;
    r = base * zoom;
    sl = sin(lon);
    cl = cos(lon);
    sa = sin(lat);
    ca = cos(lat);
    const view = [width, height, zoom, lon, lat].join("/");
    const minute = Math.floor(Date.now() / 60000);
    if (view !== cachedView || minute !== sunMinute) {
      if (minute !== sunMinute) {
        sun = sunlight(minute * 60000);
        sunMinute = minute;
      }
      if (view !== cachedView) paths = new WeakMap();
      ctx = oceanLayer;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#d8e5ff";
      for (const [i, path] of starPaths.entries()) {
        ctx.globalAlpha = 0.13 + (i + 0.5) * 0.075;
        ctx.fill(path);
      }
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(cx, cy);
      globe();
      ctx.restore();
      cachedView = view;
    }
    if (pinView !== view + ":" + selected) {
      layoutPins();
      pinView = view + ":" + selected;
    }
    ctx = overlay;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(cx, cy);
    if (!flight && zoom < 1.2) {
      ctx.globalAlpha = clamp((1.2 - zoom) * 5, 0, 1);
      orbit();
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < trail.length; i++) {
      ctx.globalAlpha = max(0, 1 - (elapsed - trail[i].arrival) / 5) ** 2;
      arc(trail[i], true);
    }
    ctx.globalAlpha = 1;
    markers();
    if (flight) arc(flight);
    ctx.restore();
  }
  function prepareDetail() {
    if (!gl || !ready || gl.isContextLost()) return;
    const pending = maps.find((map) => !map.buffer);
    if (!pending) return;
    if (!flight && !drag) uploadLand(pending);
    else {
      setTimeout(prepareDetail, 180);
      return;
    }
    scheduleDetail();
  }
  function scheduleDetail() {
    if (typeof window.requestIdleCallback === "function")
      requestIdleCallback(prepareDetail);
    else setTimeout(prepareDetail, 100);
  }
  scheduleDetail();

  return {
    render,
    canvas,
    resize,
    hitPin,
    hover,
    adapt,
    get radius() {
      return r;
    },
  };
}
