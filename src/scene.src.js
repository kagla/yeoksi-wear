// 첫 화면의 옷 짓는 가게. 모양은 모두 코드로 만든다. 고친 뒤에는 src 폴더에서 npm install, npm run build 를 실행한다.
import { Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, Color, Fog, Vector3, DoubleSide, BufferGeometry, Float32BufferAttribute, PlaneGeometry, TorusGeometry, CircleGeometry, CylinderGeometry, HemisphereLight, DirectionalLight, MathUtils } from 'three';
import { studio } from './kit.src.js';

export function start(canvas, { still = false, onLost, name = '', cover } = {}) {
  const S = studio(canvas, {
    still, onLost, tick, exposure: 1.08, limits: [-0.34, 0.3, -0.06, 0.22], zoomIn: 2,
    view: (w, h) => w > 860 ? { fov: 34, target: [1.5, 1.95, -1], yaw: -0.3, pitch: 0.1, dist: 12.4, shift: [-0.18, 0.01] } : { fov: 40, target: [1.1, 1.75, -0.6], yaw: -0.3, pitch: 0.1, dist: 11.6 },
  });
  const { scene, camera, mat, add, box, soft, cyl, ball, cone, lathe, tube, paint, halo, leaf, many, foliage, person, walk, rnd } = S;
  const oak = mat(0xb98a5a, 0.65), oakD = mat(0x8d633d, 0.7), steel = mat(0x24282b, 0.45, { metalness: 0.4 }), lime = mat(0xe9e4da, 0.95), linen = mat(0xd8c7a6, 0.9), brass = mat(0xc49a52, 0.3, { metalness: 0.75 });
  // 고른 색으로 물드는 천. 뒤쪽 천은 조금 밝고 어두운 두 가지를 섞는다.
  const dyed = new MeshStandardMaterial({ roughness: 0.92, side: DoubleSide }), dyed2 = new MeshStandardMaterial({ roughness: 0.92, side: DoubleSide }), dyed3 = new MeshStandardMaterial({ roughness: 0.92, side: DoubleSide });

  scene.background = new Color(0xc9dbe3); scene.fog = new Fog(0xd5e0e2, 19, 60);
  scene.add(new HemisphereLight(0xeaf3f8, 0xa98f70, 1.75));
  const sun = new DirectionalLight(0xffe2b8, 4.2); sun.position.set(9, 11, -13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, far: 45 }); scene.add(sun);
  const fill = new DirectionalLight(0xfff1df, 1.15); fill.position.set(-5, 6, 11); scene.add(fill);

  /* 방 */
  const planks = []; for (let i = 0; i < 34; i++) for (let j = 0; j < 5; j++) planks.push([-8 + i * 0.5, -5.2 + j * 3 + (i % 3) * 0.9]);
  many(new CylinderGeometry(0.34, 0.34, 0.06, 4, 1, false, Math.PI / 4), 0xffffff, planks.length, (q, c, i) => { q.position.set(planks[i][0], -0.03, planks[i][1]); q.scale.set(1.02, 1, 6.2); c.set(0xc29a6c).offsetHSL((rnd() - 0.5) * 0.01, 0, (rnd() - 0.5) * 0.08); }, scene, false);
  const WZ = -6, H = 5.3;   // 뒷벽: 큰 창 셋
  box(17.2, 0.62, 0.3, lime, 0, 0.31, WZ); box(17.2, 0.75, 0.3, lime, 0, H - 0.37, WZ); const wins = [-4.9, -0.2, 4.5]; for (const x of [-8, -2.55, 2.15, 7.55]) box(x === -8 ? 1.5 : 0.95, H, 0.3, lime, x, H / 2, WZ);
  for (const x of wins) { const w = 3.75; for (let i = 0; i <= 4; i++) box(i % 4 ? 0.045 : 0.08, 4, 0.09, steel, x - w / 2 + i * w / 4, 2.6, WZ); for (const y of [0.64, 1.62, 2.6, 3.58, 4.54]) box(w, 0.045, 0.09, steel, x, y, WZ); soft(w + 0.2, 0.07, 0.5, oak, x, 0.64, WZ + 0.22); }
  box(0.3, H, 15, lime, 8.15, H / 2, 1.2); box(17.2, 0.22, 13, 0xf1ece1, 0, H + 0.1, 0.5); for (let i = 0; i < 6; i++) box(17, 0.15, 0.13, oak, 0, H - 0.06, -5 + i * 2.1);
  box(17, 0.14, 0.05, oakD, 0, 0.07, WZ + 0.17); box(0.05, 0.14, 15, oakD, 7.98, 0.07, 1.2);

  /* 창밖 거리 */
  box(60, 0.1, 5, 0xb9b3a6, 0, -0.1, -9, scene, false); box(60, 0.08, 7, 0x6c7074, 0, -0.14, -15, scene, false); box(60, 0.1, 6, 0xb9b3a6, 0, -0.1, -21, scene, false); for (let i = -10; i < 10; i++) box(1.4, 0.01, 0.12, 0xe9e4d4, i * 3, -0.09, -15, scene, false);
  const house = (x, w, h, color, awn) => { const g = new Group(); g.position.set(x, 0, -24); scene.add(g); box(w, h, 5, color, 0, h / 2, -1, g); box(w + 0.3, 0.3, 5.3, 0xf0e8da, 0, h, -1, g); for (let y = 3.5; y < h - 1; y += 2.3) for (let i = 0; i < Math.floor(w / 1.7); i++) { const a = -w / 2 + 1 + i * 1.7; box(0.9, 1.4, 0.1, 0x5d7480, a, y, 1.52, g, false); box(1.05, 0.1, 0.25, 0xf0e8da, a, y - 0.75, 1.55, g, false); box(0.05, 1.4, 0.12, 0xf0e8da, a, y, 1.55, g, false); } box(w - 0.8, 1.9, 0.1, 0x49545a, 0, 1.15, 1.52, g, false); const a = box(w - 0.5, 0.06, 1.2, awn, 0, 2.4, 2, g); a.rotation.x = 0.35; };
  house(-17, 7, 9, 0xd9b79a, 0x7d8a6a); house(-9.6, 7, 11, 0xe7d9bd, 0xb4553d); house(-2.4, 6.6, 9.4, 0xc6cfcb, 0x3c5a72); house(5, 7.4, 12, 0xe2bfa8, 0xd1a24a); house(12.6, 7, 9, 0xd3cbbb, 0x6a4a58); house(20, 7, 10.5, 0xe5d6b4, 0x4b6b5a);
  const crowns = []; for (const x of [-7.4, -1.2, 5.8, 12]) { cyl(0.11, 0.17, 3, 0x6b5646, x, 1.5, -10.6); crowns.push([x, 4.3, -10.6, 1.2], [x + 0.7, 3.7, -10.4, 0.85], [x - 0.7, 3.8, -10.7, 0.85]); } foliage(leaf(0.24, 0.36), crowns, 1700, [0xd69a3f, 0xc77a33, 0xb8ab4d], scene, false);
  const tram = new Group(); scene.add(tram); soft(8.6, 2.5, 2.1, 0x2f6a5c, 0, 1.75, 0, tram, 0.25); soft(8.64, 0.95, 2.14, 0xf0e6cf, 0, 2.2, 0, tram, 0.2); for (let i = 0; i < 7; i++) box(0.95, 0.75, 2.2, 0x546c76, -3.5 + i * 1.17, 2.2, 0, tram, false); box(8, 0.2, 1.6, 0x24282b, 0, 0.4, 0, tram); for (const x of [-2.8, 2.8]) for (const s of [-0.5, 0.5]) cyl(0.32, 0.32, 1.9, 0x24282b, x + s, 0.3, 0, tram).rotation.x = Math.PI / 2;
  const w1 = person({ top: 0x3f5a7a, bottom: 0x2f3338, hair: 0x201a18, bag: 0x8a5a34 }, 0, -0.05, -8.3, Math.PI / 2), w2 = person({ top: 0xb4553d, bottom: 0x4a4038, hair: 0x5a3a26, skirt: 0x3a3a44, long: true }, 0, -0.05, -9, -Math.PI / 2);
  const bike = new Group(); scene.add(bike); const wheels = [-0.55, 0.55].map((x) => { const q = new Group(); q.position.set(x, 0.34, 0); bike.add(q); add(new TorusGeometry(0.33, 0.025, 6, 26), steel, 0, 0, 0, q); for (let i = 0; i < 4; i++) box(0.62, 0.01, 0.01, 0xb9bdbd, 0, 0, 0, q).rotation.z = i * 0.785; return q; }); tube([[-0.55, 0.34, 0], [-0.15, 0.8, 0], [0.4, 0.8, 0], [0.55, 0.34, 0]], 0.022, 0xc9483a, bike, 16); tube([[-0.15, 0.8, 0], [0, 0.32, 0], [0.4, 0.8, 0]], 0.02, 0xc9483a, bike, 12); tube([[0.42, 0.8, 0], [0.4, 1.06, 0], [0.3, 1.08, 0]], 0.018, steel, bike, 8);
  const rider = person({ top: 0xd9a84a, bottom: 0x3b4650, hair: 0x2d211d }, -0.16, 0.17, 0, Math.PI / 2, bike); rider.left[0].rotation.x = rider.right[0].rotation.x = -1.05;

  /* 천 만들기: 폭, 길이, 재질, 자리. 바람은 tick 에서 준다 */
  const cloths = [];
  const drape = (w, h, material, x, y, z, turn, sway, parent = scene, nx = 22, ny = 20) => {
    const g = new PlaneGeometry(w, h, nx, ny); g.translate(0, -h / 2, 0); const m = add(g, material, x, y, z, parent); m.rotation.y = turn; m.userData.own = true; cloths.push({ m, base: g.attributes.position.array.slice(), w, h, sway, k: rnd() * 9 }); return m;
  };
  box(7.4, 0.07, 0.07, oak, 4.1, H - 0.42, -3.9); for (const x of [1.2, 7]) cyl(0.012, 0.012, 0.4, steel, x, H - 0.3, -3.9, scene, 6); 
  drape(1.35, 3.5, dyed, 2.1, H - 0.4, -3.9, 0, 0.16); drape(1.3, 2.7, dyed2, 3.75, H - 0.4, -3.9, 0, 0.18); drape(1.3, 3.2, dyed3, 5.35, H - 0.4, -3.9, 0, 0.16);
  // 천장을 가로질러 늘어진 천
  const sag = new PlaneGeometry(1.7, 6.6, 6, 26).rotateX(-Math.PI / 2), sp = sag.attributes.position; for (let i = 0; i < sp.count; i++) { const z = sp.getZ(i), t = z / 3.3; sp.setY(i, -0.95 * Math.abs(Math.sin((t + 1) * Math.PI)) ** 1.1 + Math.sin(sp.getX(i) * 5) * 0.03); } sag.computeVertexNormals(); const sagM = add(sag, dyed2, 0.1, H - 0.28, -1.3); sagM.rotation.y = Math.PI / 2; sagM.position.x = 3.6; for (const x of [0.3, 3.6, 6.9]) box(0.07, 0.07, 1.9, oak, x, H - 0.3, -1.3);

  /* 오른쪽 벽: 두루마리 천 선반 */
  const shelf = new Group(); shelf.position.set(7.55, 0, -1.6); scene.add(shelf); const ROLL = [0xece7dc, 0x34363c, 0x2b4a7a, 0x6d7550, 0xb5543c, 0xd3a23d, 0xb9a78c, 0x8b8f92];
  for (const z of [-2.6, 0, 2.6]) box(0.8, 3.4, 0.07, oak, 0, 1.7, z, shelf); for (let r = 0; r < 5; r++) box(0.8, 0.06, 5.25, oak, 0, 0.12 + r * 0.8, 0, shelf);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { const z = -2.42 + i * 0.345 + (i > 7 ? 0.02 : 0), c = ROLL[(i * 3 + r * 5) % 8], q = cyl(0.145, 0.145, 0.74, c, -0.04, 0.3 + r * 0.8, z, shelf, 16); q.rotation.z = Math.PI / 2; if (i < 14 && (i + r) % 3 && i !== 7) { const p = cyl(0.14, 0.14, 0.72, ROLL[(i * 5 + r * 3 + 2) % 8], -0.04, 0.53 + r * 0.8, z + 0.17, shelf, 16); p.rotation.z = Math.PI / 2; } const e = cyl(0.035, 0.035, 0.76, 0xcdb083, -0.04, 0.3 + r * 0.8, z, shelf, 8); e.rotation.z = Math.PI / 2; }

  /* 재단대 */
  const cut = new Group(); cut.position.set(4.35, 0, -0.7); cut.rotation.y = 0.12; scene.add(cut);
  soft(3.1, 0.09, 1.5, oak, 0, 0.94, 0, cut, 0.02); for (const x of [-1.4, 1.4]) for (const z of [-0.62, 0.62]) box(0.09, 0.9, 0.09, oakD, x, 0.45, z, cut); box(2.8, 0.05, 1.2, oakD, 0, 0.3, 0, cut); for (let i = 0; i < 7; i++) soft(0.34, 0.14 + rnd() * 0.12, 0.8, ROLL[i % 8], -1.15 + i * 0.38, 0.42, 0, cut, 0.03);
  box(1.75, 0.02, 1.52, dyed, -0.55, 1.0, 0, cut); const lap = new PlaneGeometry(1.75, 0.62, 24, 6); const lp = lap.attributes.position; for (let i = 0; i < lp.count; i++) lp.setZ(i, Math.sin(lp.getX(i) * 9) * 0.05 * (0.31 - lp.getY(i))); lap.computeVertexNormals(); add(lap, dyed, -0.55, 0.7, 0.77, cut);
  box(0.62, 0.008, 0.9, 0xf4ead2, -0.8, 1.017, 0, cut, false); box(0.02, 0.012, 1.1, 0xf3c84b, -0.35, 1.02, 0, cut); for (const s of [-1, 1]) { const b = box(0.018, 0.012, 0.26, steel, 0.12 + s * 0.02, 1.03, 0.2, cut); b.rotation.y = s * 0.25; add(new TorusGeometry(0.045, 0.012, 6, 16), steel, 0.12 - s * 0.055, 1.03, 0.38, cut).rotation.x = Math.PI / 2; }
  for (let i = 0; i < 5; i++) { cyl(0.05, 0.05, 0.1, ROLL[(i * 2 + 2) % 8], 0.72 + i * 0.14, 1.05, 0.42 - (i % 2) * 0.14, cut, 12); } soft(0.36, 0.09, 0.3, 0xd98f6a, 1.1, 1.04, -0.3, cut, 0.04); 
  const cutter = person({ skin: 0xe6b592, hair: 0x9a958c, top: 0x34506b, bottom: 0x2f3338, apron: 0xcdb083 }, 4.1, 0, -1.95, 0.15);

  /* 재봉틀 */
  const sew = new Group(); sew.position.set(-0.55, 0, -4.1); sew.rotation.y = 0.3; scene.add(sew); soft(1.7, 0.07, 0.8, oak, 0, 0.78, 0, sew, 0.02); for (const x of [-0.72, 0.72]) { box(0.06, 0.76, 0.06, steel, x, 0.38, 0.3, sew); box(0.06, 0.76, 0.06, steel, x, 0.38, -0.3, sew); box(0.05, 0.05, 0.6, steel, x, 0.2, 0, sew); }
  soft(0.62, 0.07, 0.26, steel, 0.05, 0.85, 0, sew, 0.02); soft(0.13, 0.36, 0.17, steel, 0.28, 1.03, 0, sew, 0.03); soft(0.56, 0.12, 0.15, steel, 0.03, 1.19, 0, sew, 0.05); soft(0.12, 0.2, 0.14, steel, -0.2, 1.1, 0, sew, 0.03); box(0.3, 0.02, 0.155, brass, 0.03, 1.19, 0, sew, false); const hand = add(new TorusGeometry(0.1, 0.022, 8, 22), steel, 0.38, 1.13, 0, sew); hand.rotation.y = Math.PI / 2; cyl(0.03, 0.03, 0.12, 0xc9483a, 0.2, 1.31, 0, sew, 10); const needle = cyl(0.008, 0.008, 0.14, 0xd6dadb, -0.2, 0.96, 0, sew, 6); needle.userData.own = true;
  drape(0.9, 0.72, dyed, -0.35, 0.83, 0.42, 0, 0.05, sew, 14, 8); box(0.9, 0.015, 0.62, dyed, -0.35, 0.83, 0.1, sew); cyl(0.2, 0.22, 0.06, oak, 0.05, 0.5, -0.85, sew); for (const a of [0, 2.1, 4.2]) cyl(0.02, 0.02, 0.5, oakD, 0.05 + Math.cos(a) * 0.15, 0.25, -0.85 + Math.sin(a) * 0.15, sew, 6);
  const sewer = person({ skin: 0xf0c4a2, hair: 0x4a2a1c, top: 0xf0d9a8, bottom: 0x6b4a3a, long: true }, 0.05, -0.32, -0.78, 0, sew); sewer.legs.forEach((l) => { l.rotation.x = -1.35; }); sewer.left[0].rotation.x = sewer.right[0].rotation.x = -0.75; sewer.left[1].rotation.x = sewer.right[1].rotation.x = -0.7;
  tube([[0.75, 0.8, -0.3], [0.8, 1.4, -0.3], [0.6, 1.62, -0.2], [0.35, 1.55, -0.05]], 0.014, steel, sew, 14); cone(0.12, 0.15, mat(0xc9483a, 0.5, { side: DoubleSide }), 0.3, 1.52, -0.03, sew).rotation.z = -0.5;

  /* 거울과 손님 */
  const mir = new Group(); mir.position.set(1.95, 0, -4.7); mir.rotation.y = -0.35; scene.add(mir); soft(1.15, 2.5, 0.08, oakD, 0, 1.35, 0, mir, 0.03); add(new PlaneGeometry(1.0, 2.32), new MeshStandardMaterial({ roughness: 0.08, metalness: 0.15, map: paint(128, 256, (g, w, h) => { const a = g.createLinearGradient(0, 0, w, h); a.addColorStop(0, '#e6eef0'); a.addColorStop(0.45, '#b7c9ce'); a.addColorStop(0.5, '#eef4f4'); a.addColorStop(0.56, '#a9bdc3'); a.addColorStop(1, '#8a9ca0'); g.fillStyle = a; g.fillRect(0, 0, w, h); }) }), 0, 1.35, 0.045, mir, false);

  /* 옷걸이 줄 */
  const rack = new Group(); rack.position.set(5.0, 0, 1.75); rack.rotation.y = -0.42; scene.add(rack); for (const x of [-1.05, 1.05]) { cyl(0.022, 0.022, 1.85, steel, x, 0.95, 0, rack, 8); box(0.04, 0.04, 0.62, steel, x, 0.05, 0, rack); for (const z of [-0.28, 0.28]) ball(0.045, steel, x, 0.03, z, rack, 8); } const bar = cyl(0.02, 0.02, 2.1, steel, 0, 1.86, 0, rack, 8); bar.rotation.z = Math.PI / 2; box(2.1, 0.03, 0.03, steel, 0, 0.14, 0, rack);

  /* 옷 본: 둘레를 따라 주름을 준 통. pts 는 [높이, 가로 반지름, 앞뒤 반지름, 주름] */
  const shell = (pts, material, parent, folds = 9, n = 56, open = 0) => {
    const v = [], idx = [], rows = pts.length; pts.forEach(([y, a, b, f = 0]) => { for (let i = 0; i <= n; i++) { const t = open + (i / n) * (Math.PI * 2 - open * 2) + Math.PI / 2, k = 1 + f * (Math.sin(t * folds) * 0.6 + Math.sin(t * folds * 0.5 + 1) * 0.4); v.push(Math.cos(t) * a * k, y + Math.sin(t * folds) * f * 0.12, Math.sin(t) * b * k); } });
    for (let r = 0; r < rows - 1; r++) for (let i = 0; i < n; i++) { const a = r * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Array(v.length / 3 * 2).fill(0), 2)); g.setIndex(idx); g.computeVertexNormals(); return add(g, material, 0, 0, 0, parent);
  };
  const smooth = (keys, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const y = MathUtils.lerp(keys[0][0], keys.at(-1)[0], i / n); let j = 0; while (j < keys.length - 2 && (keys[j + 1][0] - y) * Math.sign(keys.at(-1)[0] - keys[0][0]) < 0) j++; const a = keys[j], b = keys[j + 1], t = MathUtils.smoothstep((y - a[0]) / (b[0] - a[0]), 0, 1); return [y, 1, 2, 3].map((q, k) => k ? MathUtils.lerp(a[k] || 0, b[k] || 0, t) : y); });
  const sleeve = (s, m, p, end, r1, r2, ang) => { const u = new Group(); u.position.set(s * 0.19, 1.42, 0); u.rotation.z = s * ang; p.add(u); shell(smooth([[0.07, r1 * 0.55, r1 * 0.6, 0], [0, r1, r1 * 0.95, 0], [-end * 0.5, (r1 + r2) / 2, (r1 + r2) / 2, 0.05], [-end, r2, r2, 0.03]], 12), m, u, 5, 22); return u; };
  const button = (y, z, p, c = 0xf6efe2, x = 0) => { const q = cyl(0.013, 0.013, 0.008, c, x, y, z, p, 10); q.rotation.x = Math.PI / 2; };
  const seam = (m) => { const c = new MeshStandardMaterial({ roughness: 0.9 }); c.userData = m; return c; }, stitch = seam();
  const MAKE = [
    (p, m) => {   // 셔츠
      shell(smooth([[1.53, 0.075, 0.075, 0], [1.49, 0.13, 0.095, 0], [1.43, 0.215, 0.12, 0], [1.25, 0.22, 0.155, 0.015], [1.0, 0.2, 0.15, 0.05], [0.72, 0.235, 0.18, 0.09]]), m, p, 7); sleeve(-1, m, p, 0.6, 0.085, 0.056, 0.2); sleeve(1, m, p, 0.6, 0.085, 0.056, 0.2);
      for (const s of [-1, 1]) { const c = box(0.1, 0.055, 0.012, m, s * 0.047, 1.515, 0.085, p); c.rotation.set(-0.5, s * 0.5, s * 0.45); } box(0.034, 0.74, 0.008, stitch, 0, 1.1, 0.165, p).rotation.x = 0.03; for (let i = 0; i < 6; i++) button(1.4 - i * 0.12, 0.168 + (i < 1 ? -0.03 : 0), p); box(0.1, 0.11, 0.008, stitch, 0.11, 1.27, 0.143, p).rotation.y = 0.35;
    },
    (p, m) => {   // 원피스
      shell(smooth([[1.5, 0.11, 0.09, 0], [1.45, 0.19, 0.11, 0], [1.28, 0.195, 0.15, 0.01], [1.06, 0.145, 0.115, 0.015], [0.98, 0.165, 0.135, 0.05], [0.6, 0.31, 0.27, 0.12], [0.3, 0.4, 0.35, 0.16]], 30), m, p, 13, 104); sleeve(-1, m, p, 0.24, 0.095, 0.1, 0.42); sleeve(1, m, p, 0.24, 0.095, 0.1, 0.42);
      const b = add(new TorusGeometry(0.147, 0.013, 8, 40), stitch, 0, 1.06, 0, p); b.rotation.x = Math.PI / 2; b.scale.y = 0.8; for (const s of [-1, 1]) tube([[s * 0.01, 1.06, 0.118], [s * 0.05, 1.0, 0.15], [s * 0.045, 0.86, 0.19]], 0.008, stitch, p, 8); tube([[-0.11, 1.5, 0.01], [-0.06, 1.47, 0.08], [0, 1.455, 0.1], [0.06, 1.47, 0.08], [0.11, 1.5, 0.01]], 0.008, stitch, p, 14);
    },
    (p, m) => {   // 코트
      shell(smooth([[1.52, 0.09, 0.09, 0], [1.48, 0.15, 0.11, 0], [1.42, 0.245, 0.14, 0], [1.2, 0.245, 0.18, 0.01], [0.95, 0.24, 0.185, 0.03], [0.6, 0.28, 0.22, 0.06], [0.34, 0.31, 0.25, 0.09]], 26), m, p, 7, 64, 0.05); sleeve(-1, m, p, 0.63, 0.105, 0.078, 0.17); sleeve(1, m, p, 0.63, 0.105, 0.078, 0.17);
      for (const s of [-1, 1]) { const l = box(0.09, 0.3, 0.014, stitch, s * 0.062, 1.345, 0.158, p); l.rotation.set(-0.2, s * 0.28, s * 0.27); const c = box(0.16, 0.085, 0.02, m, s * 0.082, 1.52, 0.055, p); c.rotation.set(-0.6, s * 0.75, s * 0.28); box(0.14, 0.018, 0.012, stitch, s * 0.145, 0.86, 0.17, p).rotation.set(0, s * 0.6, 0); for (let i = 0; i < 3; i++) button(1.12 - i * 0.17, 0.198, p, 0x2a2320, s * 0.052); }
      box(0.012, 0.8, 0.008, 0x1d1c1c, 0.0, 0.76, 0.205, p).rotation.x = -0.055;
    },
    (p, m) => {   // 바지
      shell(smooth([[1.08, 0.142, 0.112, 0], [1.0, 0.16, 0.128, 0.01], [0.86, 0.185, 0.145, 0.02], [0.78, 0.18, 0.13, 0.02]], 10), m, p, 5); for (const s of [-1, 1]) { const g = new Group(); g.position.x = s * 0.093; p.add(g); shell(smooth([[0.84, 0.095, 0.13, 0], [0.6, 0.112, 0.12, 0.03], [0.1, 0.128, 0.125, 0.05]], 14), m, g, 4, 28); box(0.008, 0.68, 0.006, stitch, 0, 0.47, 0.128, g); }
      const b = add(new TorusGeometry(0.146, 0.017, 8, 40), stitch, 0, 1.075, 0, p); b.rotation.x = Math.PI / 2; b.scale.y = 0.79; button(1.075, 0.133, p); for (const s of [-1, 1]) box(0.1, 0.012, 0.008, stitch, s * 0.125, 0.98, 0.09, p).rotation.set(0, s * 0.95, s * 0.8);
    },
  ];
  // 몸통 마네킹
  const form = (x, z, k, turn) => { const g = new Group(); g.position.set(x, 0, z); g.rotation.y = turn; g.scale.setScalar(k); scene.add(g); const b = new Group(); g.add(b); shell(smooth([[1.62, 0.055, 0.055, 0], [1.53, 0.058, 0.06, 0], [1.48, 0.12, 0.085, 0], [1.42, 0.185, 0.11, 0], [1.26, 0.172, 0.135, 0], [1.06, 0.128, 0.1, 0], [0.88, 0.17, 0.13, 0], [0.76, 0.145, 0.12, 0]], 34), linen, b, 1, 40); cyl(0.062, 0.058, 0.03, oakD, 0, 1.635, 0, b); ball(0.028, oakD, 0, 1.67, 0, b, 10); cyl(0.143, 0.143, 0.02, oakD, 0, 0.76, 0, b, 26).scale.z = 0.83; cyl(0.024, 0.024, 0.68, oakD, 0, 0.44, 0, g, 10); for (const a of [0.5, 2.6, 4.7]) tube([[0, 0.3, 0], [Math.cos(a) * 0.13, 0.16, Math.sin(a) * 0.13], [Math.cos(a) * 0.29, 0.02, Math.sin(a) * 0.29]], 0.02, oakD, g, 10); return { g, b }; };
  cyl(0.95, 1.0, 0.16, oak, 1.15, 0.08, 1.35, scene, 44); add(new TorusGeometry(0.97, 0.015, 6, 50), brass, 1.15, 0.155, 1.35).rotation.x = Math.PI / 2;
  const main = form(1.15, 1.35, 1.42, 0.12); main.g.position.y = 0.16;
  const wear = MAKE.map((make, i) => { const g = new Group(); main.g.add(g); make(g, dyed); return { g, v: 0 }; });
  const side = [[-1.75, 0.9, 0, 0.5], [6.3, -3.9, 1, -0.6]].map(([x, z, i, turn], k) => { const f = form(x, z, 1.02, turn), g = new Group(); f.g.add(g); MAKE[i](g, [dyed3, dyed2, dyed][k]); return f; });
  // 걸린 옷
  const hung = [0, 2, 1, 0, 2, 0, 1].map((k, i) => { const g = new Group(); g.position.set(-0.84 + i * 0.28, 1.86, 0); g.rotation.y = 1.25; rack.add(g); add(new TorusGeometry(0.035, 0.007, 6, 14, 4.2), steel, 0, -0.01, 0, g); tube([[-0.2, -0.17, 0], [0, -0.06, 0], [0.2, -0.17, 0]], 0.012, oakD, g, 8); const q = new Group(); q.position.y = -1.6; g.add(q); MAKE[k](q, [dyed, dyed3, dyed2][i % 3]); q.scale.set(0.94, 1, 0.55); return g; });

  /* 손님과 개 */
  const guest = person({ skin: 0xd9a27d, hair: 0x201a18, top: 0xf0ece2, bottom: 0x4c5a66, bag: 0x8a5a34 }, 2.75, 0, 0.75, -1.15);
  const dog = new Group(); dog.position.set(2.75, 0, 2.05); dog.rotation.y = -0.55; scene.add(dog); const fur = mat(0xd08a4e, 0.95), cream = mat(0xf6e8d2, 0.95), nose = mat(0x241c1a, 0.4);
  ball(0.17, fur, 0, 0.25, -0.06, dog, 16).scale.set(0.9, 1.15, 1); ball(0.13, cream, 0, 0.33, 0.05, dog, 14).scale.set(0.95, 1.3, 0.8); for (const s of [-1, 1]) { cyl(0.035, 0.032, 0.3, cream, s * 0.075, 0.16, 0.12, dog, 10); ball(0.045, cream, s * 0.075, 0.03, 0.15, dog, 10); ball(0.09, fur, s * 0.12, 0.1, -0.07, dog, 12).scale.z = 1.4; }
  const dh = new Group(); dh.position.set(0, 0.55, 0.08); dog.add(dh); ball(0.125, fur, 0, 0, 0, dh, 18).scale.set(1.05, 0.95, 0.95); ball(0.06, cream, 0, -0.035, 0.11, dh, 12).scale.z = 1.25; ball(0.02, nose, 0, -0.012, 0.185, dh, 8); for (const s of [-1, 1]) { const e = cone(0.045, 0.1, fur, s * 0.08, 0.12, 0, dh, 4); e.rotation.z = -s * 0.2; ball(0.014, nose, s * 0.05, 0.03, 0.112, dh, 8); ball(0.035, cream, s * 0.075, -0.03, 0.08, dh, 8); } const dt2 = new Group(); dt2.position.set(0, 0.2, -0.2); dog.add(dt2); add(new TorusGeometry(0.065, 0.032, 8, 16, 4.4), fur, 0, 0.09, 0, dt2).rotation.y = Math.PI / 2; const scarf = add(new TorusGeometry(0.105, 0.03, 8, 22), dyed, 0, 0.45, 0.05, dog); scarf.rotation.x = 1.35;
  // 바구니, 실, 화분
  lathe([[0.2, 0], [0.27, 0.34], [0.25, 0.34], [0.18, 0.02]], 0xc49a64, -0.35, 0, 2.7, scene, 20); for (let i = 0; i < 6; i++) ball(0.1, ROLL[(i * 3 + 1) % 8], -0.35 + Math.cos(i) * 0.12, 0.32 + (i % 2) * 0.08, 2.7 + Math.sin(i) * 0.12, scene, 12); lathe([[0.2, 0], [0.27, 0.42], [0.24, 0.42]], 0xe9e4da, 7.1, 0, 1.75, scene, 20); foliage(leaf(0.2, 0.52), [[7.1, 1.05, 1.75, 0.5, 1.3]], 90, [0x55794f, 0x6f9160], scene);
  add(new PlaneGeometry(1.9, 0.535), new MeshStandardMaterial({ roughness: 1, transparent: true, map: paint(710, 200, (g, w, h) => { g.fillStyle = '#24282b'; g.font = '800 128px "Nanum Myeongjo",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h / 2 + 6); }) }), -0.2, H - 0.36, WZ + 0.16, scene, false);
  const steam = Array.from({ length: 6 }, (_, i) => { const s = halo(0, 0, 0, 0.4, 0xffffff, scene, true); s.userData.t = i / 6; return s; }); const iron = new Group(); iron.position.set(5.3, 1.06, -0.75); scene.add(iron); soft(0.13, 0.08, 0.27, 0xc9483a, 0, 0, 0, iron, 0.03); tube([[0, 0.03, -0.1], [0, 0.13, -0.06], [0, 0.13, 0.07], [0, 0.04, 0.1]], 0.014, steel, iron, 10);

  /* 글이 놓이는 앞쪽 천. 카메라에 붙어 있고 넓은 화면에서만 보인다 */
  scene.add(camera); const nx = 90, ny = 22, front = new Mesh(new PlaneGeometry(1, 1, nx, ny), new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, fog: false, toneMapped: false })); front.geometry.setAttribute('color', new Float32BufferAttribute(new Float32Array((nx + 1) * (ny + 1) * 3), 3)); front.userData.own = true; front.frustumCulled = false; camera.add(front); const hem = new Mesh(new PlaneGeometry(1, 1, 1, ny), new MeshBasicMaterial({ side: DoubleSide, fog: false, toneMapped: false })); hem.userData.own = true; hem.frustumCulled = false; camera.add(hem);
  const hang = (t) => {
    const w = canvas.clientWidth, h = canvas.clientHeight; front.visible = hem.visible = w > 860; if (!front.visible) return;
    const D = 3.6, Hh = 2 * D * Math.tan(MathUtils.degToRad(camera.fov / 2)), px = Hh / h, left = (-0.5 - 0.18) * w * px, wide = (cover ? cover() : w * 0.38) * px, p = front.geometry.attributes.position, q = hem.geometry.attributes.position, e = front.geometry.attributes.color;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, sw = (Math.sin(v * 3.2 - t * 0.9) * 0.022 + Math.sin(v * 7 - t * 1.5) * 0.008) * u * (0.35 + v), x = left - 0.05 + (wide + 0.05) * u + sw, y = Hh * (0.56 - v * 1.14), f = u * 17 + Math.sin(v * 2.1 + t * 0.35) * 0.55 + Math.sin(u * 7 + v) * 1.1 + t * 0.12, z = -D + Math.sin(f) * 0.016, shade = 1 + (Math.cos(f) * 0.075 + Math.cos(f * 2.3 + 1) * 0.03) * (0.35 + u * 0.75) - (u > 0.985 ? 0.05 : 0) + (0.5 - v) * 0.05; e.setXYZ(j * (nx + 1) + i, rgb.r * shade, rgb.g * shade, rgb.b * shade); p.setXYZ(j * (nx + 1) + i, x, y, z); if (i === nx) { q.setXYZ(j * 2, x - 0.042, y, z + 0.006); q.setXYZ(j * 2 + 1, x - 0.036, y, z + 0.006); } }
    p.needsUpdate = q.needsUpdate = e.needsUpdate = true;
  };

  /* 바뀌는 것 */
  let pick = 2, tall = 1, broad = 1, nowTall = 1, nowBroad = 1, first = true; const want = new Color(0x2b4a7a), c = new Color(), rgb = new Color(0x2b4a7a);
  const flow = wear.map(({ g }) => []);
  function tick(dt, t) {
    const k = first ? 1 : 1 - Math.exp(-dt * 5); first = false; rgb.lerp(want, k); const L = c.copy(rgb).getHSL({}).l;
    dyed.color.copy(rgb); dyed2.color.copy(rgb).offsetHSL(0, -0.04, L > 0.6 ? -0.07 : 0.09); dyed3.color.copy(rgb).offsetHSL(0, -0.02, L > 0.6 ? -0.13 : -0.05 + (L < 0.2 ? 0.12 : 0)); stitch.color.copy(rgb).offsetHSL(0, 0, L > 0.5 ? -0.1 : 0.08);
    hem.material.color.copy(stitch.color);
    nowTall += (tall - nowTall) * k; nowBroad += (broad - nowBroad) * k; main.g.scale.set(1.42, 1.42 * nowTall, 1.42);
    wear.forEach((w, i) => { const goal = i === pick ? 1 : 0; w.v += (goal - w.v) * k; if (Math.abs(goal - w.v) < 0.004) w.v = goal; w.g.visible = w.v > 0.02; const e = w.v; w.g.scale.set(nowBroad * (0.8 + 0.2 * e), Math.max(0.01, e), (0.4 + nowBroad * 0.6) * (0.8 + 0.2 * e)); w.g.position.y = (1 - e) * 1.45; w.g.rotation.z = Math.sin(t * 0.9 + i) * 0.006; });
    main.g.rotation.y = 0.12 + Math.sin(t * 0.22) * 0.45;
    for (const q of cloths) { const p = q.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = q.base[i * 3], y = q.base[i * 3 + 1], d = -y / q.h; p.setZ(i, (Math.sin(x * 5 / q.w * 1.6 + t * 1.1 + q.k) * 0.4 + Math.sin(y * 1.9 + t * 1.4 + q.k)) * q.sway * d + Math.sin(x * 14 / q.w) * 0.035); p.setX(i, x * (1 - 0.06 * Math.sin(d * 3)) + Math.sin(t * 0.8 + y + q.k) * 0.05 * d); } p.needsUpdate = true; q.m.geometry.computeVertexNormals(); }
    sagM.position.y = H - 0.28 + Math.sin(t * 0.7) * 0.02; hung.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.1 + i * 0.7) * 0.03; }); hang(t);
    needle.position.y = 0.96 + Math.sin(t * 16) * 0.025; hand.rotation.z = -t * 8; sewer.head.rotation.x = 0.42 + Math.sin(t * 0.6) * 0.04; sewer.left[1].rotation.x = -0.7 + Math.sin(t * 0.8) * 0.12;
    cutter.right[0].rotation.x = -0.72 - Math.sin(t * 0.9) * 0.14; cutter.right[1].rotation.x = -0.4 + Math.sin(t * 5) * 0.05; cutter.left[0].rotation.x = -0.7; cutter.left[1].rotation.x = -0.35; cutter.head.rotation.x = 0.4 + Math.sin(t * 0.9) * 0.05;
    guest.head.rotation.y = Math.sin(t * 0.5) * 0.3; guest.g.rotation.y = -1.15 + Math.sin(t * 0.4) * 0.22; guest.right[0].rotation.x = -0.35 + Math.sin(t * 0.4) * 0.15; dh.rotation.y = Math.sin(t * 0.55) * 0.5; dh.rotation.z = Math.sin(t * 0.4) * 0.12; dt2.rotation.z = Math.sin(t * 7) * 0.32;
    const lap2 = (sp, a, n) => ((t * sp + a) % n + n) % n - n / 2; w1.g.position.x = lap2(0.75, 9, 26); walk(w1, t * 5.4); w2.g.position.x = -lap2(0.6, 16, 28); walk(w2, t * 4.8 + 1); bike.position.set(lap2(2.1, 20, 40), -0.08, -12.6); wheels.forEach((w) => { w.rotation.z = -t * 6; }); rider.legs[0].rotation.x = -0.7 + Math.sin(t * 5) * 0.4; rider.legs[1].rotation.x = -0.7 - Math.sin(t * 5) * 0.4; tram.position.set(-lap2(3.2, 70, 90), -0.05, -16);
    steam.forEach((s) => { const a = (s.userData.t + t * 0.2) % 1; s.position.set(5.3 + Math.sin(a * 6) * 0.06, 1.12 + a * 0.8, -0.75); s.scale.setScalar(0.16 + a * 0.5); s.material.opacity = Math.sin(Math.PI * a) * 0.35; });
  }
  const own = (p) => [p.g, ...p.legs, ...p.left, ...p.right, p.head];
  S.go([main.g, main.b, ...wear.map((w) => w.g), ...hung, dog, dh, dt2, tram, bike, ...wheels, ...own(rider), ...own(w1), ...own(w2), ...own(sewer), ...own(cutter), ...own(guest), sagM, hand].filter((o) => o.isGroup));
  return { set(kind, color, height, fit) { pick = kind; want.set(color); tall = height / 168; broad = [0.97, 1.05, 1.17][fit]; S.touch(); }, jump: S.jump, info: S.info };
}
