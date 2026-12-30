import * as T from "three";
// Sampled at 2° latitude intervals from Natural Earth land (world-atlas 110m).
import land from "./land.json";

function dots(
  parent: T.Group,
  positions: number[],
  colors: number[],
  size: number,
) {
  const geometry = new T.BufferGeometry();
  const vertices = new T.Float32BufferAttribute(positions, 3);
  geometry.setAttribute("position", vertices);
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const material = new T.ShaderMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    uniforms: { diameter: { value: size } },
    vertexShader: `varying vec3 tint;
 uniform float diameter;
 void main(){
 tint=color;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_PointSize=diameter;
 }`,
    fragmentShader: `varying vec3 tint;
 void main(){
 float radius=length(gl_PointCoord-.5);
 gl_FragColor=vec4(tint,1.-smoothstep(.31,.5,radius));
 #include <colorspace_fragment>
 }`,
  });
  const cloud = new T.Points(geometry, material);
  cloud.onBeforeRender = (renderer) => {
    material.uniforms.diameter!.value = Math.max(
      1.6,
      (size * renderer.domElement.width) / 510,
    );
  };
  parent.add(cloud);
}

function createGlobe(root: T.Scene) {
  const globe = new T.Group();
  root.add(globe);
  const r = 2.67;
  const polar = (lat: number, lon: number) =>
    new T.Vector3().setFromSphericalCoords(
      r,
      T.MathUtils.degToRad(90 - lat),
      T.MathUtils.degToRad(lon),
    );
  globe.add(
    new T.Mesh(
      new T.SphereGeometry(r - 0.035, 96, 64),
      new T.ShaderMaterial({
        vertexShader: `varying vec3 n;
 void main(){ n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `varying vec3 n;
 void main(){
 float edge=1.-max(0.,normalize(n).z);
 gl_FragColor=vec4(vec3(.002,.009,.043)+vec3(.0,.06,.22)*edge+vec3(.0,.59,1.)*pow(edge,4.),1.);
 #include <colorspace_fragment>
 }`,
      }),
    ),
  );
  const blue = new T.Color(0x147fff),
    cyan = new T.Color(0x54feff),
    tint = new T.Color();
  const coords: number[] = [],
    colors: number[] = [];
  for (const { lat, count, ids } of land)
    for (const id of ids) {
      const p = polar(lat, (id * 360) / count - 180);
      coords.push(...p.toArray());
      colors.push(
        ...tint
          .copy(blue)
          .lerp(cyan, 0.52 + 0.42 * Math.sin(p.x * 2 + p.y))
          .toArray(),
      );
    }
  dots(globe, coords, colors, 3.65);
  const grid = new T.LineBasicMaterial({
    color: 0x349aff,
    transparent: true,
    opacity: 0.28,
  });
  // Batch parallels and meridians into one draw call.
  const segments: T.Vector3[] = [];
  function line(points: T.Vector3[]) {
    for (let i = 1; i < points.length; i++)
      segments.push(points[i - 1]!, points[i]!);
  }
  for (let lat = -75; lat <= 75; lat += 15)
    line(Array.from({ length: 181 }, (_, i) => polar(lat, i * 2)));
  for (let lon = 0; lon < 360; lon += 15)
    line(Array.from({ length: 91 }, (_, i) => polar(i * 2 - 90, lon)));
  globe.add(
    new T.LineSegments(new T.BufferGeometry().setFromPoints(segments), grid),
  );
  const hub = polar(-1.29, 36.82);
  const amber = new T.MeshBasicMaterial({ color: 0xff792f });
  const ice = new T.MeshBasicMaterial({ color: 0xabffff });
  const bead = new T.SphereGeometry(0.06, 10, 8);
  const anchor = new T.Mesh(bead, amber);
  anchor.scale.setScalar(2);
  anchor.position.copy(hub);
  globe.add(anchor);
  const destinations = [
    [51, -0.12],
    [25, 55],
    [-34, 18],
    [1, 104],
    [40, -74],
    [6, 3],
    [28, 77],
    [-23, -46],
    [35, 139],
    [-34, 151],
  ] as const;
  const routes = destinations.map(([lat, lon], i) => {
    const end = polar(lat, lon);
    const arc = Array.from({ length: 81 }, (_, j) => {
      const t = j / 80;
      return hub
        .clone()
        .lerp(end, t)
        .setLength(
          r +
            0.02 +
            Math.sin(t * Math.PI) * (0.24 + 0.12 * hub.distanceTo(end)),
        );
    });
    globe.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(arc),
        new T.LineBasicMaterial({
          color: i % 3 === 0 ? 0xff7639 : 0x00d2ff,
          transparent: true,
          opacity: 0.8,
        }),
      ),
    );
    const marker = new T.Mesh(bead, ice),
      pulse = new T.Mesh(bead, amber);
    marker.position.copy(end);
    globe.add(marker, pulse);
    return { arc, pulse };
  });
  let phase = 0,
    tilt = 0.17,
    turn = 0;
  return (time: number, dt: number, x: number, y: number) => {
    phase += dt * 0.085;
    tilt += (0.17 + y * 0.42 - tilt) * dt * 4;
    turn += (x * 1.25 - turn) * dt * 4;
    globe.rotation.set(tilt, -0.47 + phase + turn, -0.12);
    routes.forEach(({ arc, pulse }, i) => {
      const u = ((time * 0.27 + i * 0.37) % 1) * 80,
        j = Math.floor(u);
      pulse.position.lerpVectors(arc[j]!, arc[j + 1]!, u - j);
    });
  };
}

export function mountGlobe(
  host: HTMLDivElement,
  onReady: (ready: boolean) => void,
) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4, 4, 3.6, -3.6, 0.1, 40);
  camera.position.z = 14;
  const update = createGlobe(scene);
  let x = 0,
    y = 0,
    time = 0,
    last = 0,
    frame = 0,
    interval = 1000 / 30;
  let running = false,
    lost = false;
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - last < interval - 1) return;
    const dt = Math.min((now - last) / 1000, 0.06);
    last = now;
    time += dt;
    update(time, dt, x, y);
    renderer.render(scene, camera);
  }
  function setActive(next: boolean) {
    if (next === running) return;
    running = next;
    if (running && !lost) frame = requestAnimationFrame(draw);
    else cancelAnimationFrame(frame);
  }
  function resize() {
    if (lost || !host.clientWidth) return;
    const mobile = host.clientWidth < 420;
    interval = 1000 / (mobile ? 24 : 30);
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.35 : 1.6));
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    renderer.render(scene, camera);
    onReady(true);
  }
  function move(e: PointerEvent) {
    if (!running || e.target !== host) return;
    const rect = host.getBoundingClientRect();
    x = (2 * (e.clientX - rect.left)) / rect.width - 1;
    y = (2 * (e.clientY - rect.top)) / rect.height - 1;
  }
  function reset() {
    x = y = 0;
  }
  function lose(e: Event) {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(frame);
    onReady(false);
  }
  function restore() {
    lost = false;
    resize();
    if (running) frame = requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(resize);
  update(0, 0, 0, 0);
  observer.observe(host);
  host.append(canvas);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerdown", move);
  host.addEventListener("pointerleave", reset);
  host.addEventListener("pointercancel", reset);
  canvas.addEventListener("webglcontextlost", lose);
  canvas.addEventListener("webglcontextrestored", restore);
  return {
    setActive,
    dispose() {
      setActive(false);
      observer.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      host.removeEventListener("pointerleave", reset);
      host.removeEventListener("pointercancel", reset);
      canvas.removeEventListener("webglcontextlost", lose);
      canvas.removeEventListener("webglcontextrestored", restore);
      canvas.remove();
      const resources = new Set<T.BufferGeometry | T.Material>();
      scene.traverse((obj) => {
        if (
          obj instanceof T.Mesh ||
          obj instanceof T.Line ||
          obj instanceof T.Points
        ) {
          resources.add(obj.geometry);
          resources.add(obj.material);
        }
      });
      resources.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
