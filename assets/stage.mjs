import { heavens, city, arches } from './atelier.mjs';
import { gear, stepArt, deck, shard, flag, sign, bell, runner } from './machines.mjs';
const pc = window.pc;
export function buildStage(canvas, level, starter = false) {
  const app = new pc.Application(canvas, {
    graphicsDeviceOptions: { antialias: false, alpha: false, preserveDrawingBuffer: true },
  });
  app.setCanvasResolution(pc.RESOLUTION_FIXED, 1280, 720);
  const cam = new pc.Entity('Clocktower • orthographic camera');
  app.root.addChild(cam);
  cam.addComponent('camera', {
    projection: pc.PROJECTION_ORTHOGRAPHIC,
    orthoHeight: 360,
    nearClip: 0.1,
    farClip: 1200,
    clearColor: new pc.Color(0.08, 0.08, 0.18),
  });
  cam.setPosition(640, -360, 500);
  const dev = app.graphicsDevice,
    mesh = new pc.Mesh(dev);
  mesh.setPositions([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]);
  mesh.setUvs(0, [0, 0, 1, 0, 1, 1, 0, 1]);
  mesh.setIndices([0, 1, 2, 0, 2, 3]);
  mesh.update();
  function material(pic) {
    const tex = new pc.Texture(dev, {
      width: pic.width,
      height: pic.height,
      format: pc.PIXELFORMAT_RGBA8,
      flipY: true,
      mipmaps: false,
      minFilter: pc.FILTER_LINEAR,
      magFilter: pc.FILTER_LINEAR,
      addressU: pc.ADDRESS_CLAMP_TO_EDGE,
      addressV: pc.ADDRESS_CLAMP_TO_EDGE,
    });
    tex.setSource(pic);
    const mat = new pc.ShaderMaterial({
      uniqueName: 'paintedSprite',
      attributes: { aPosition: pc.SEMANTIC_POSITION, aUv: pc.SEMANTIC_TEXCOORD0 },
      vertexCode:
        'attribute vec3 aPosition; attribute vec2 aUv; uniform mat4 matrix_model; uniform mat4 matrix_viewProjection; varying vec2 vUv; void main(void){ vUv=aUv; gl_Position=matrix_viewProjection*matrix_model*vec4(aPosition,1.0); }',
      fragmentCode:
        'uniform sampler2D uPicture; varying vec2 vUv; void main(void){gl_FragColor=texture2D(uPicture,vUv);}',
    });
    mat.setParameter('uPicture', tex);
    mat.blendType = pc.BLEND_NORMAL;
    mat.depthWrite = false;
    mat.cull = pc.CULLFACE_NONE;
    mat.update();
    return mat;
  }
  const world = new pc.Entity('Clockwork');
  app.root.addChild(world);
  function sprite(name, mat, x, y, w, h, z, parent = world) {
    const e = new pc.Entity(name);
    parent.addChild(e);
    e.addComponent('render', {
      meshInstances: [new pc.MeshInstance(mesh, mat, e)],
      castShadows: false,
      receiveShadows: false,
    });
    e.setLocalPosition(x, -y, z);
    e.setLocalScale(w, h, 1);
    return e;
  }
  const layers = [heavens(), city(), arches()].map((pic, i) =>
    sprite(
      ['Sky', 'Belfries', 'Viaduct'][i],
      material(pic),
      pic.width / 2,
      360,
      pic.width,
      720,
      i,
      app.root,
    ),
  );
  const cogs = new Map(),
    padMat = material(stepArt()),
    gem = material(shard());
  const rotors = level.wheels.map((g) => {
    if (!cogs.has(g.n)) cogs.set(g.n, material(gear(g.n)));
    const d = (g.r * 340) / 150;
    return sprite(g.id, cogs.get(g.n), g.x, g.y, d, d, 10);
  });
  const pads = level.padsAt(0).map((p) => sprite(p.id, padMat, p.x, p.y + 16, p.w + 4, 34, 16));
  level.decks.forEach((d) => {
    const w = d.end - d.x;
    sprite(d.id, material(deck(w)), d.x + w / 2, d.y + 192.5, w + 16, 385, 18);
  });
  sprite('Wayfinder', material(sign()), 268, 439, 79, 82, 19);
  const flags = [material(flag(false)), material(flag(true))];
  const posts = level.checkpoints
    .slice(1)
    .map((p, i) => sprite('Checkpoint ' + (i + 1), flags[0], p.x + 27, p.y - 61, 96, 122, 20));
  if (!starter) sprite('Finish bell', material(bell()), level.END, 289, 232, 260, 19);
  const crystals = level.gems.map(([x, y], i) => sprite('Shard ' + i, gem, x, y, 80, 84, 21));
  const poses = Array.from({ length: 11 }, (_, i) => material(runner(i)));
  const hero = sprite('Courier', poses[0], 158, 435, 90, 82, 30);
  function update(s, scroll, time) {
    cam.setPosition(scroll + 640, -360, 500);
    layers.forEach((e, i) =>
      e.setLocalPosition(e.getLocalScale().x / 2 + scroll * (1 - [0.116, 0.392, 0.66][i]), -360, i),
    );
    rotors.forEach((e, i) => {
      const g = level.wheels[i];
      e.setLocalEulerAngles(0, 0, (-(g.phase + (g.speed * s.tick) / level.HZ) * 180) / Math.PI);
    });
    pads.forEach((e, i) => {
      const p = s.pads[i];
      e.setLocalPosition(p.x, -p.y - 16, 16 + i * 0.005);
    });
    posts.forEach((e, i) => (e.render.meshInstances[0].material = flags[+(s.cp > i)]));
    crystals.forEach((e, i) => {
      e.enabled = !(s.bits & (1 << i));
      e.setLocalPosition(level.gems[i][0], -level.gems[i][1] - Math.sin(time * 2.8 + i) * 5, 21);
    });
    const pose = !s.support
      ? s.vy < 0
        ? 9
        : 10
      : Math.abs(s.vx) > 15
        ? 1 + (Math.floor(s.stride / 10) % 8)
        : 0;
    const squash = s.land * 0.65,
      sy = 1 - squash + (pose === 0 ? Math.sin(time * 3) * 0.012 : 0);
    hero.render.meshInstances[0].material = poses[pose];
    hero.enabled = !s.respawn;
    hero.setLocalPosition(s.x - s.face * 6.6, -s.y + 34.44 * sy, 30);
    hero.setLocalScale(s.face * 90 * (1 + squash), 82 * sy, 1);
  }
  return { app, update };
}
