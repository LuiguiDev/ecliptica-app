import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { ZODIAC, OTHERS, sunLongitude, signIndexForLongitude } from './constellations.js';
import { makeEarthTextures, makeGlowTexture, makeStarGlowTexture, makeDotTexture, makeTextSprite } from './textures.js';

const RING = 88;       // radio del cinturón zodiacal
const ORBIT = 36;      // radio de la órbita terrestre
const EARTH_R = 3.9;   // radio de la Tierra
const SUN_R = 9;
const FIG_SCALE = 9.1; // escala de las figuras de constelación
const DEG = Math.PI / 180;
const OBLIQUITY = 23.44 * DEG; // inclinación del eje terrestre respecto a la eclíptica
const TILT_COLOR = '#7fe7ff';

// Funde la opacidad de un grupo al mostrarlo u ocultarlo. Devuelve la ref del
// grupo y la del factor de fundido [0, 1].
function useFade(visible, renderOrder) {
  const group = useRef();
  const fade = useRef(visible ? 1 : 0);
  const applied = useRef(null);
  useFrame(() => {
    const target = visible ? 1 : 0;
    const f = Math.abs(fade.current - target) < 0.005 ? target : THREE.MathUtils.lerp(fade.current, target, 0.12);
    fade.current = f;
    if (!group.current || f === applied.current) return;
    applied.current = f;
    group.current.visible = f > 0;
    group.current.traverse(o => {
      if (renderOrder !== undefined) o.renderOrder = renderOrder;
      if (!o.material) return;
      o.material.userData.baseOpacity ??= o.material.opacity;
      o.material.opacity = o.material.userData.baseOpacity * f;
    });
  });
  return [group, fade];
}

function starField() {
  const n = 1800;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(380 + Math.random() * 200);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return g;
}

function circlePoints(r) {
  const pts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  return pts;
}

function Sun() {
  const glow = useMemo(() => makeGlowTexture(), []);
  const glow2 = useMemo(
    () => makeGlowTexture('rgba(255,240,200,0.9)', 'rgba(255,180,60,0)'),
    []
  );
  return (
    <group>
      <mesh>
        <sphereGeometry args={[SUN_R, 48, 48]} />
        <meshBasicMaterial color="#ffdf6b" />
      </mesh>
      <sprite scale={[55, 55, 1]}>
        <spriteMaterial map={glow} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite scale={[26, 26, 1]}>
        <spriteMaterial map={glow2} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <pointLight intensity={900} distance={0} decay={2} color="#fff3d0" />
    </group>
  );
}

function Earth({ day, tiltVisible }) {
  const ref = useRef();
  const tilt = useRef();
  const [axis, tiltFade] = useFade(tiltVisible);
  const { day: dayTex, night: nightTex } = useMemo(() => makeEarthTextures(), []);
  const sunDirView = useMemo(() => ({ value: new THREE.Vector3(0, 0, 1) }), []);
  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      map: dayTex,
      emissiveMap: nightTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 2.5,
      roughness: 0.9,
      metalness: 0,
    });
    // Las luces de ciudad solo aparecen en el lado nocturno: se atenúan según
    // el ángulo entre la normal de la superficie y la dirección al Sol.
    m.onBeforeCompile = shader => {
      shader.uniforms.uSunDirView = sunDirView;
      shader.fragmentShader = ('uniform vec3 uSunDirView;\n' + shader.fragmentShader)
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          totalEmissiveRadiance *= 1.0 - smoothstep(-0.1, 0.2, dot(normalize(vNormal), normalize(uSunDirView)));`
        );
    };
    return m;
  }, [dayTex, nightTex, sunDirView]);
  const lambda = (sunLongitude(day) + 180) * DEG; // Tierra opuesta al signo visible
  const x = Math.cos(lambda) * ORBIT;
  const z = Math.sin(lambda) * ORBIT;
  useFrame(({ camera }, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.6;
    if (tilt.current) tilt.current.rotation.x = AXIS_TILT * tiltFade.current;
    sunDirView.value.set(-x, 0, -z).transformDirection(camera.matrixWorldInverse);
  });
  return (
    <group position={[x, 0, z]}>
      <group ref={tilt}>
        <mesh ref={ref} material={material}>
          <sphereGeometry args={[EARTH_R, 32, 32]} />
        </mesh>
        <group ref={axis}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.22, EARTH_R * 2 + 6, 8, 1, true]} />
            <meshBasicMaterial color={TILT_COLOR} transparent />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function SightArrow({ day }) {
  const shaft = useRef();
  const head = useRef();
  const lambda = (sunLongitude(day) + 180) * DEG;
  const earthPos = new THREE.Vector3(Math.cos(lambda) * ORBIT, 0, Math.sin(lambda) * ORBIT);
  const dir = earthPos.clone().negate().normalize(); // Tierra → Sol → anillo
  const headLen = 7;
  const end = earthPos.clone().addScaledVector(dir, ORBIT + RING - 6);
  const shaftStart = earthPos.clone().addScaledVector(dir, EARTH_R + 0.4);
  const shaftLen = end.clone().sub(shaftStart).length() - headLen;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

  useFrame(() => {
    if (shaft.current) {
      shaft.current.position.copy(shaftStart).addScaledVector(dir, shaftLen / 2);
      shaft.current.quaternion.copy(quat);
      shaft.current.scale.y = shaftLen;
    }
    if (head.current) {
      head.current.position.copy(end).addScaledVector(dir, -headLen / 2);
      head.current.quaternion.copy(quat);
    }
  });

  return (
    <group>
      <mesh ref={shaft} position={shaftStart.clone().addScaledVector(dir, shaftLen / 2)} quaternion={quat} scale={[1, shaftLen, 1]}>
        <cylinderGeometry args={[0.35, 0.35, 1, 10, 1, true]} />
        <meshBasicMaterial color="#d23bd2" />
      </mesh>
      <mesh ref={head} position={end.clone().addScaledVector(dir, -headLen / 2)} quaternion={quat}>
        <coneGeometry args={[1.6, headLen, 14]} />
        <meshBasicMaterial color="#ff5cf0" />
      </mesh>
    </group>
  );
}

// Tamaño aparente según magnitud: estrellas brillantes, medias y tenues
const MAG_BUCKETS = [
  { max: 2.5, size: 2.6 },
  { max: 3.8, size: 1.8 },
  { max: Infinity, size: 1.2 },
];

const STAR_LABEL_H = 0.3 / 1.4; // alto de la leyenda en unidades locales de la figura (compensa el aumento de FIG_SCALE)

function FeaturedStar({ star, position, active, scale = 1 }) {
  const glow = useMemo(() => makeStarGlowTexture(star.color), [star.color]);
  const label = useMemo(() => makeTextSprite(star.name, { color: star.color, italic: false }), [star]);
  const s = (active ? 0.62 : 0.5) / scale;
  const h = STAR_LABEL_H / scale;
  const left = star.label === 'left';
  return (
    <group position={position}>
      <sprite scale={[s, s, 1]}>
        <spriteMaterial map={glow} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite
        position={[(left ? -0.14 : 0.14) / scale, 0, 0.02]}
        center={[left ? 1 : 0, 0.5]}
        scale={[h * label.aspect, h, 1]}
      >
        <spriteMaterial map={label.tex} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}

const CONSTELLATION_LABEL_H_PX = 20;
const ACTIVE_CONSTELLATION_LABEL_H_PX = 24;
const _titlePos = new THREE.Vector3();

const THEMES = {
  zodiac: { line: '#7f7fd4', lineOpacity: 0.65, star: '#c9c9ff', title: '#a9a9e0' },
  other: { line: '#4fbfa8', lineOpacity: 0.6, star: '#d4fff4', title: '#7fdcc8' },
};

function ConstellationFigure({ c, position, active = false, theme = THEMES.zodiac }) {
  const baseScale = FIG_SCALE * c.scale;
  const { lineGeo, pointGeos } = useMemo(() => {
    const linePts = [];
    for (const [a, b] of c.lines) {
      linePts.push(...c.stars[a], 0, ...c.stars[b], 0);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
    const featured = new Set(c.featured.map(f => f.index));
    const pgs = MAG_BUCKETS.map(({ max, size }, b) => {
      const min = b === 0 ? -Infinity : MAG_BUCKETS[b - 1].max;
      const pos = c.stars.flatMap(([sx, sy], i) =>
        !featured.has(i) && c.mags[i] > min && c.mags[i] <= max ? [sx, sy, 0] : []
      );
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      return { geo: g, size };
    });
    return { lineGeo: lg, pointGeos: pgs };
  }, [c]);

  const dot = useMemo(() => makeDotTexture(), []);
  const top = useMemo(() => Math.max(...c.stars.map(([, sy]) => sy)), [c]);
  const titles = useMemo(
    () => ({
      idle: makeTextSprite(c.name, { color: theme.title, italic: false }),
      active: makeTextSprite(c.name, { color: '#ff8ef2', italic: false }),
    }),
    [c.name, theme.title]
  );
  const titleTex = active ? titles.active : titles.idle;
  const titleH = active ? 4.8 : 3.8;
  const group = useRef();
  const title = useRef();
  const titleSprite = useRef();
  useFrame(({ camera, size }) => {
    if (!group.current) return;
    const target = active ? baseScale * 1.4 : baseScale;
    const s = THREE.MathUtils.lerp(group.current.scale.x, target, 0.12);
    group.current.scale.setScalar(s);
    if (title.current) title.current.position.y = top * s + 2.2;
    if (titleSprite.current) {
      titleSprite.current.getWorldPosition(_titlePos);
      const viewH = 2 * Math.tan((camera.fov * DEG) / 2) * _titlePos.distanceTo(camera.position);
      const targetPx = active ? ACTIVE_CONSTELLATION_LABEL_H_PX : CONSTELLATION_LABEL_H_PX;
      const h = Math.max(titleH, (targetPx / size.height) * viewH);
      titleSprite.current.scale.set(h * titleTex.aspect, h, 1);
    }
  });

  const lineColor = active ? '#ff5cf0' : theme.line;
  const starColor = active ? '#ffffff' : theme.star;

  return (
    <>
      <Billboard position={position}>
        <group ref={group} scale={[baseScale, baseScale, baseScale]}>
          <lineSegments geometry={lineGeo}>
            <lineBasicMaterial color={lineColor} transparent opacity={active ? 1 : theme.lineOpacity} />
          </lineSegments>
          {pointGeos.map(({ geo, size }) => (
            <points key={size} geometry={geo}>
              <pointsMaterial
                color={starColor}
                size={active ? size * 1.25 : size}
                map={dot}
                transparent
                alphaTest={0.1}
                depthWrite={false}
                sizeAttenuation
              />
            </points>
          ))}
          {c.featured.map(f => (
            <FeaturedStar key={f.star} star={f} position={[...c.stars[f.index], 0.01]} active={active} scale={c.scale} />
          ))}
        </group>
        <group ref={title} position={[0, top * baseScale + 2.2, 0]}>
          <sprite ref={titleSprite} center={[0.5, 0]} scale={[titleH * titleTex.aspect, titleH, 1]}>
            <spriteMaterial map={titleTex.tex} transparent depthWrite={false} />
          </sprite>
        </group>
      </Billboard>
    </>
  );
}

// La Tierra recorre la órbita en sentido horario visto desde +y, así que la
// vista cenital mira desde el polo sur de la eclíptica: el norte queda en −y.
const ECLIPTIC_NORTH = -1;
// Giro en x que lleva el eje +y local al eje de la Tierra. El polo norte se
// inclina hacia longitud 90°, de cara al Sol en el solsticio de junio.
const AXIS_TILT = ECLIPTIC_NORTH * OBLIQUITY;

// Constelación fuera del zodiaco: sobre la esfera celeste a su latitud
// eclíptica real. Su opacidad se funde al activarla o desactivarla.
function OtherConstellation({ c, visible }) {
  const [group] = useFade(visible, -1); // se dibujan antes que el zodiaco, que queda encima
  const position = useMemo(() => {
    const a = c.angle * DEG;
    const b = c.lat * DEG * ECLIPTIC_NORTH;
    return [Math.cos(b) * Math.cos(a) * RING, Math.sin(b) * RING, Math.cos(b) * Math.sin(a) * RING];
  }, [c]);

  return (
    <group ref={group}>
      <ConstellationFigure c={c} position={position} theme={THEMES.other} />
    </group>
  );
}

function EclipticBand() {
  const inner = useMemo(() => circlePoints(RING - 15), []);
  const outer = useMemo(() => circlePoints(RING + 15), []);
  const orbit = useMemo(() => circlePoints(ORBIT), []);
  return (
    <group>
      <lineLoop>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(inner.flatMap(p => [p.x, p.y, p.z])), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#3d6fd8" transparent opacity={0.55} />
      </lineLoop>
      <lineLoop>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(outer.flatMap(p => [p.x, p.y, p.z])), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#3d6fd8" transparent opacity={0.55} />
      </lineLoop>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[RING - 15, RING + 15, 128]} />
        <meshBasicMaterial color="#1a2b66" transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <lineLoop>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(orbit.flatMap(p => [p.x, p.y, p.z])), 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#8e8ee0" transparent opacity={0.8} />
      </lineLoop>
    </group>
  );
}

// Ecuador celeste: plano perpendicular al eje terrestre, que corta la
// eclíptica en los equinoccios (longitudes 0° y 180°).
function CelestialEquator({ visible }) {
  const [group] = useFade(visible);
  const line = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(circlePoints(RING));
    const mat = new THREE.LineDashedMaterial({ color: TILT_COLOR, dashSize: 4, gapSize: 5, transparent: true, opacity: 0.9 });
    return new THREE.Line(geo, mat).computeLineDistances();
  }, []);
  return (
    <group ref={group} rotation-x={AXIS_TILT}>
      <primitive object={line} />
    </group>
  );
}

function EclipticLabel() {
  const { tex, aspect } = useMemo(() => makeTextSprite('Eclíptica'), []);
  const h = 7;
  return (
    <sprite position={[-72, -8, -24]} scale={[h * aspect, h, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
}

function Animator({ playing, speed, setDay }) {
  useFrame((_, dt) => {
    if (playing) setDay(d => ((d - 1 + dt * speed) % 365) + 1);
  });
  return null;
}

const FIT_RADIUS = RING + 26;
const SUN_SCREEN_Y = 0.3;

function ZenithControls() {
  const controls = useRef();
  const camera = useThree(state => state.camera);
  const size = useThree(state => state.size);

  useEffect(() => {
    const verticalHalf = Math.tan((camera.fov * DEG) / 2);
    const horizontalHalf = verticalHalf * (size.width / size.height);
    const verticalRoom = Math.min(SUN_SCREEN_Y, 1 - SUN_SCREEN_Y);
    const distance = Math.max(
      FIT_RADIUS / horizontalHalf,
      FIT_RADIUS / (2 * verticalRoom * verticalHalf)
    ) * 1.02;
    const visibleHalfHeight = distance * verticalHalf;
    const lift = (0.5 - SUN_SCREEN_Y) * 2 * visibleHalfHeight;

    camera.position.set(0, distance, lift);
    if (controls.current) {
      controls.current.target.set(0, 0, lift);
      controls.current.update();
    }
  }, [camera, size]);

  return <OrbitControls ref={controls} enableDamping dampingFactor={0.08} maxDistance={700} minDistance={60} />;
}

export default function Scene({ day, playing, speed, setDay, othersVisible, tiltVisible }) {
  const activeIdx = signIndexForLongitude(sunLongitude(day));
  const bg = useMemo(() => starField(), []);

  return (
    <Canvas camera={{ position: [0, 420, 0.1], fov: 50, near: 0.1, far: 2000 }} style={{ background: '#050510' }}>
      <ambientLight intensity={0.25} />
      <points geometry={bg}>
        <pointsMaterial color="#9db2e8" size={1.1} sizeAttenuation={false} transparent opacity={0.8} />
      </points>
      <Sun />
      <Earth day={day} tiltVisible={tiltVisible} />
      <SightArrow day={day} />
      <EclipticBand />
      <CelestialEquator visible={tiltVisible} />
      <EclipticLabel />
      {ZODIAC.map((c, i) => (
        <ConstellationFigure
          key={c.name}
          c={c}
          position={[Math.cos(c.angle * DEG) * RING, 0, Math.sin(c.angle * DEG) * RING]}
          active={i === activeIdx}
        />
      ))}
      {OTHERS.map(c => (
        <OtherConstellation key={c.name} c={c} visible={othersVisible} />
      ))}
      <Animator playing={playing} speed={speed} setDay={setDay} />
      <ZenithControls />
    </Canvas>
  );
}
