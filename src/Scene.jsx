import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { ZODIAC, OTHERS } from './constellations.js';
import { DAY_MS } from './sky.js';
import { makeEarthTextures, makeMoonTexture, makeGlowTexture, makeStarGlowTexture, makeDotTexture, makeTextSprite } from './textures.js';

const RING = 88;       // radio del cinturón zodiacal
const ORBIT = 36;      // radio de la órbita terrestre
const EARTH_R = 3.9;   // radio de la Tierra
const MOON_ORBIT = 12;
const MOON_R = 2.2;
const MOON_COLOR = '#65bcff';
const HORIZON_R = 9;   // radio del disco del horizonte, dentro de la órbita lunar
const RISING_COLOR = '#5cff6a';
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
      {/* Sin atenuación: las distancias comprimidas de la escena harían que la
          Luna recibiera mucha más luz en luna nueva que en luna llena. */}
      <pointLight intensity={900 / (ORBIT - EARTH_R) ** 2} decay={0} color="#fff3d0" />
    </group>
  );
}

// Material cuya emisión se atenúa según `mask`: GLSL en función de `facing`, el
// coseno del ángulo entre la normal de la superficie y la dirección al Sol.
function useSunMaskedMaterial(position, mask, makeParams) {
  const [material, sunDirView] = useMemo(() => {
    const sunDir = { value: new THREE.Vector3(0, 0, 1) };
    const m = new THREE.MeshStandardMaterial(makeParams());
    m.onBeforeCompile = shader => {
      shader.uniforms.uSunDirView = sunDir;
      shader.fragmentShader = ('uniform vec3 uSunDirView;\n' + shader.fragmentShader)
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float facing = dot(normalize(vNormal), normalize(uSunDirView));
          totalEmissiveRadiance *= ${mask};`
        );
    };
    // Sin clave propia, three reutilizaría el mismo programa para máscaras distintas.
    m.customProgramCacheKey = () => mask;
    return [m, sunDir];
  }, [mask, makeParams]);
  useFrame(({ camera }) => {
    sunDirView.value.copy(position).negate().transformDirection(camera.matrixWorldInverse);
  });
  return material;
}

// Las luces de ciudad solo aparecen en el lado nocturno.
const CITY_LIGHTS_MASK = '1.0 - smoothstep(-0.1, 0.2, facing)';
function earthParams() {
  const { day, night } = makeEarthTextures();
  return { map: day, emissiveMap: night, emissive: '#ffffff', emissiveIntensity: 2.5, roughness: 0.9, metalness: 0 };
}

const Z_AXIS = new THREE.Vector3(0, 0, 1);

// Punto en el lugar elegido y plano de su horizonte, en coordenadas de la malla
// terrestre (meridiano 0 en +x, norte en +y).
function Horizon({ place }) {
  const edge = useMemo(() => new THREE.BufferGeometry().setFromPoints(circlePoints(HORIZON_R)), []);
  const { zenith, facing } = useMemo(() => {
    const lat = place.lat * DEG;
    const lon = place.lon * DEG;
    const up = new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
    return { zenith: up, facing: new THREE.Quaternion().setFromUnitVectors(Z_AXIS, up) };
  }, [place]);
  return (
    <>
      <mesh position={zenith.clone().multiplyScalar(EARTH_R)}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial color={RISING_COLOR} transparent />
      </mesh>
      <group quaternion={facing}>
        <mesh>
          <circleGeometry args={[HORIZON_R, 64]} />
          <meshBasicMaterial color={RISING_COLOR} transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <lineLoop geometry={edge} rotation-x={Math.PI / 2}>
          <lineBasicMaterial color={RISING_COLOR} transparent opacity={0.7} />
        </lineLoop>
      </group>
    </>
  );
}

// Gira de forma decorativa salvo con `byHour`: entonces su inclinación y su
// rotación son las reales, dadas por el tiempo sidéreo `gast`.
function Earth({ position, tiltVisible, byHour, gast, place }) {
  const ref = useRef();
  const tilt = useRef();
  const lead = useRef(0); // adelanto del giro sobre la rotación real
  const [axis, tiltFade] = useFade(tiltVisible);
  const [horizon, hourFade] = useFade(byHour);
  const material = useSunMaskedMaterial(position, CITY_LIGHTS_MASK, earthParams);
  useFrame((_, dt) => {
    if (!ref.current || !tilt.current) return;
    const real = gast * DEG;
    if (byHour) {
      const shortest = Math.atan2(Math.sin(lead.current), Math.cos(lead.current));
      lead.current = THREE.MathUtils.lerp(shortest, 0, 0.12);
      ref.current.rotation.y = real + lead.current;
    } else {
      ref.current.rotation.y += dt * 0.6;
      lead.current = ref.current.rotation.y - real;
    }
    tilt.current.rotation.x = AXIS_TILT * Math.max(tiltFade.current, hourFade.current);
  });
  return (
    <group position={position}>
      <group ref={tilt}>
        <mesh ref={ref} material={material} rotation-x={NORTH_DOWN}>
          <sphereGeometry args={[EARTH_R, 32, 32]} />
          <group ref={horizon}>{place && <Horizon place={place} />}</group>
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

// El brillo azul de la Luna se limita al lado diurno.
const MOONLIGHT_MASK = 'smoothstep(-0.05, 0.7, facing)';
function moonParams() {
  const texture = makeMoonTexture();
  return { map: texture, emissiveMap: texture, emissive: MOON_COLOR, emissiveIntensity: 0.4, roughness: 1 };
}

// Rotación sincrónica: el meridiano 0 lunar apunta siempre a la Tierra. El halo
// se desplaza hacia el Sol para realzar el lado iluminado.
function Moon({ earth, position, longitude }) {
  const glow = useMemo(() => makeStarGlowTexture(MOON_COLOR), []);
  const material = useSunMaskedMaterial(position, MOONLIGHT_MASK, moonParams);
  const orbit = useMemo(() => new THREE.BufferGeometry().setFromPoints(circlePoints(MOON_ORBIT)), []);
  return (
    <>
      <lineLoop position={earth} geometry={orbit}>
        <lineBasicMaterial color="#b4b4c4" transparent opacity={0.3} />
      </lineLoop>
      <mesh position={position} rotation={[NORTH_DOWN, longitude * DEG + Math.PI, 0]} material={material}>
        <sphereGeometry args={[MOON_R, 32, 32]} />
      </mesh>
      <sprite position={position.clone().setLength(position.length() - 0.4 * MOON_R)} scale={[10, 10, 1]}>
        <spriteMaterial map={glow} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
    </>
  );
}

function SightArrow({ origin, radius, end, color, tip, transparent = false }) {
  const dir = end.clone().sub(origin);
  const headLen = 7;
  const start = radius + 0.4;
  const shaftLen = dir.length() - start - headLen;
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <group position={origin} quaternion={quat}>
      <mesh position-y={start + shaftLen / 2} scale-y={shaftLen}>
        <cylinderGeometry args={[0.44, 0.44, 1, 10, 1, true]} />
        <meshBasicMaterial color={color} transparent={transparent} />
      </mesh>
      <mesh position-y={start + shaftLen + headLen / 2}>
        <coneGeometry args={[1.6, headLen, 14]} />
        <meshBasicMaterial color={tip} transparent={transparent} />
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

function ConstellationFigure({ c, position, solar = false, lunar = false, rising = false, theme = THEMES.zodiac }) {
  const active = solar || lunar || rising;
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
      lunar: makeTextSprite(c.name, { color: MOON_COLOR, italic: false }),
      rising: makeTextSprite(c.name, { color: RISING_COLOR, italic: false }),
    }),
    [c.name, theme.title]
  );
  const titleTex = rising ? titles.rising : solar ? titles.active : lunar ? titles.lunar : titles.idle;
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

  const lineColor = rising ? RISING_COLOR : lunar ? MOON_COLOR : solar ? '#ff5cf0' : theme.line;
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

// La Tierra recorre la órbita en sentido horario visto desde +y, así que el
// norte de la eclíptica queda en −y. La cámara parte de ese lado y lo toma como
// arriba: se ve el hemisferio norte y las órbitas giran en sentido antihorario.
const ECLIPTIC_NORTH = -1;
// Giro en x que lleva el eje +y local al eje de la Tierra. El polo norte se
// inclina hacia longitud 90°, de cara al Sol en el solsticio de junio.
const AXIS_TILT = ECLIPTIC_NORTH * OBLIQUITY;
// Media vuelta en x que lleva el norte de las texturas (+y) al de la eclíptica.
const NORTH_DOWN = Math.PI;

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

function SignSector({ index, color }) {
  return (
    <group rotation-y={-index * 30 * DEG}>
      <mesh rotation-x={Math.PI / 2}>
        <ringGeometry args={[RING - 15, RING + 15, 24, 1, 0, 30 * DEG]} />
        <meshBasicMaterial color={color} transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

// Flecha y sector de un signo, que se funden juntos.
function SignPointers({ visible, origin, radius, longitude, sign, color, tip }) {
  const [group] = useFade(visible);
  return (
    <group ref={group}>
      <SightArrow origin={origin} radius={radius} end={radial(longitude, RING - 6)} color={color} tip={tip} transparent />
      <SignSector index={sign} color={tip} />
    </group>
  );
}

function EclipticBand({ solarSign }) {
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
      <SignSector index={solarSign} color="#ff5cf0" />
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
    <sprite position={[72, 0, 0]} scale={[h * aspect, h, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
}

function Animator({ playing, speed, setTime }) {
  useFrame((_, dt) => {
    if (playing) setTime(t => t + dt * speed * DAY_MS);
  });
  return null;
}

const FIT_RADIUS = RING + 26;

function ZenithControls({ panel }) {
  const controls = useRef();
  const lastFit = useRef();
  const camera = useThree(state => state.camera);
  const size = useThree(state => state.size);

  useEffect(() => {
    // Centrar el Sol en el espacio libre sin cambiar el pivote de la cámara.
    const fit = () => {
      if (!controls.current) return;
      const { width, height } = panel?.parentElement?.getBoundingClientRect() ?? size;
      const rect = panel?.getBoundingClientRect();
      const bottom = panel && getComputedStyle(panel).getPropertyValue('--dock').trim() === 'bottom';
      const leftInset = rect && !bottom ? rect.right : 0;
      const bottomInset = rect && bottom ? height - rect.top : 0;
      const room = Math.min(width - leftInset, height - bottomInset);
      const distance = FIT_RADIUS * height / (room * Math.tan(camera.fov * DEG / 2));
      camera.setViewOffset(width, height, -leftInset / 2, bottomInset / 2, width, height);
      const target = controls.current.target;
      const zoom = lastFit.current ? camera.position.distanceTo(target) / lastFit.current : 1;
      camera.position.sub(target).setLength(distance * zoom).add(target);
      lastFit.current = distance;
      controls.current.update();
    };
    fit();
    const observer = new ResizeObserver(fit);
    if (panel) observer.observe(panel);
    return () => observer.disconnect();
  }, [camera, size, panel]);

  return <OrbitControls ref={controls} enableDamping dampingFactor={0.08} maxDistance={1400} minDistance={60} />;
}

function radial(longitude, distance) {
  return new THREE.Vector3(Math.cos(longitude * DEG) * distance, 0, Math.sin(longitude * DEG) * distance);
}

export default function Scene({ sky, place, playing, speed, setTime, byHour, lunarVisible, othersVisible, tiltVisible, panel }) {
  const earth = radial(sky.sun, -ORBIT);
  const moon = radial(sky.moon, MOON_ORBIT).add(earth);
  const bg = useMemo(() => starField(), []);

  return (
    <Canvas camera={{ position: [0, 420 * ECLIPTIC_NORTH, 0.1], up: [0, ECLIPTIC_NORTH, 0], fov: 50, near: 0.1, far: 2000 }} style={{ background: '#050510' }}>
      <ambientLight intensity={0.25} />
      <points geometry={bg}>
        <pointsMaterial color="#9db2e8" size={1.1} sizeAttenuation={false} transparent opacity={0.8} />
      </points>
      <Sun />
      <Earth position={earth} tiltVisible={tiltVisible} byHour={byHour} gast={sky.gast} place={place} />
      <Moon earth={earth} position={moon} longitude={sky.moon} />
      <SightArrow origin={earth} radius={EARTH_R} end={radial(sky.sun, RING - 6)} color="#d23bd2" tip="#ff5cf0" />
      <SignPointers visible={lunarVisible} origin={moon} radius={MOON_R} longitude={sky.moon} sign={sky.lunarSign} color="#319bff" tip={MOON_COLOR} />
      {/* Nace donde el borde del horizonte corta la eclíptica por el este. */}
      {place && (
        <SignPointers visible={byHour} origin={radial(sky.rising, HORIZON_R).add(earth)} radius={0}
          longitude={sky.rising} sign={sky.risingSign} color="#2fd04a" tip={RISING_COLOR} />
      )}
      <EclipticBand solarSign={sky.solarSign} />
      <CelestialEquator visible={tiltVisible} />
      <EclipticLabel />
      {ZODIAC.map((c, i) => (
        <ConstellationFigure
          key={c.name}
          c={c}
          position={[Math.cos(c.angle * DEG) * RING, 0, Math.sin(c.angle * DEG) * RING]}
          solar={i === sky.solarSign}
          lunar={lunarVisible && i === sky.lunarSign}
          rising={byHour && i === sky.risingSign}
        />
      ))}
      {OTHERS.map(c => (
        <OtherConstellation key={c.name} c={c} visible={othersVisible} />
      ))}
      <Animator playing={playing} speed={speed} setTime={setTime} />
      <ZenithControls panel={panel} />
    </Canvas>
  );
}
