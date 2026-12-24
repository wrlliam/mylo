"use client";

import { Canvas, invalidate, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Color, ExtrudeGeometry, MathUtils, Shape, type Group, type Mesh, type MeshStandardMaterial, type PerspectiveCamera } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Star } from "@/components/star";
import { cn } from "@/lib/utils";

type Vec = [number, number, number];

const RED = "#cf2e2a";
const YELLOW = "#fdb827";
const BLUE = "#5fb0d3";
const GREEN = "#4c9148";
const LAVENDER = "#b9a4e3";
const CORAL = "#f0787c";
const WHITE = "#ffffff";
const WOOD = "#c98b52";
const DARK = "#3d2b20";

/** `from` is where its star jumps out, `label` is what the button says. */
const CHORES = [
  { id: "bed", label: "Make the bed", points: 5, from: [-1.8, 1.4, -1] },
  { id: "dog", label: "Feed the dog", points: 10, from: [1.5, 1.6, 1.3] },
  { id: "plant", label: "Water the plant", points: 5, from: [2.3, 2, -2.2] },
  { id: "toys", label: "Tidy the toys", points: 15, from: [-2.1, 1.2, 1.7] },
] as const satisfies { id: string; label: string; points: number; from: Vec }[];
type ChoreId = (typeof CHORES)[number]["id"];

const lerp = MathUtils.lerp;
const between = (a: Vec, b: Vec, p: number): Vec => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];

/** Runs `pose` with 0 (messy) to 1 (done) while it changes. The scene only draws when something moves. */
function usePose(done: boolean, seconds: number, pose: (p: number) => void) {
  const time = useRef(done ? 1 : 0);
  const calm = useReducedMotion();
  useFrame((_, delta) => {
    const step = calm ? 1 : Math.min(delta, 0.05) / seconds;
    time.current = MathUtils.clamp(time.current + (done ? step : -step), 0, 1);
    pose(MathUtils.smootherstep(time.current, 0, 1));
    if (time.current !== (done ? 1 : 0)) invalidate();
  });
}

function Box({ size, r = 0.06, color, ...props }: { size: Vec; r?: number; color: string; position?: Vec; rotation?: Vec }) {
  const [x, y, z] = size;
  const geometry = useMemo(() => new RoundedBoxGeometry(x, y, z, 3, r), [x, y, z, r]);
  return (
    <mesh geometry={geometry} castShadow receiveShadow {...props}>
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}

function Tube({ top, bottom = top, height, color, ...props }: { top: number; bottom?: number; height: number; color: string; position?: Vec }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      <cylinderGeometry args={[top, bottom, height, 40]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}

function Ball({ color, scale, ...props }: { color: string; scale: number | Vec; position?: Vec; rotation?: Vec }) {
  return (
    <mesh castShadow scale={scale} {...props}>
      <sphereGeometry args={[1, 28, 20]} />
      <meshStandardMaterial color={color} roughness={0.85} />
    </mesh>
  );
}

/** Something you can tap. It grows a little under the pointer so it reads as pressable. */
function Tappable({ hot, onTap, onHover, position, children }: { hot: boolean; onTap: () => void; onHover: (on: boolean) => void; position: Vec; children: ReactNode }) {
  return (
    <group
      position={position}
      scale={hot ? 1.05 : 1}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta < 8) onTap(); // more than that was a drag to turn the room
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={() => onHover(false)}
    >
      {children}
    </group>
  );
}

function Bed({ done }: { done: boolean }) {
  const duvet = useRef<Group>(null!);
  const pillow = useRef<Group>(null!);
  usePose(done, 0.7, (p) => {
    const lift = Math.sin(p * Math.PI) * 0.5;
    duvet.current.position.set(lerp(0.42, 0, p), lerp(0.74, 0.8, p) + lift, lerp(0.75, 0.5, p));
    duvet.current.rotation.set(lerp(0.08, 0, p), lerp(0.5, 0, p), lerp(-0.2, 0, p));
    duvet.current.scale.set(1, lerp(1.5, 1, p), lerp(0.6, 1, p));
    pillow.current.position.set(lerp(1.35, 0, p), lerp(0.12, 0.88, p) + lift * 1.6, lerp(1.1, -1, p));
    pillow.current.rotation.set(0, lerp(0.9, 0, p), 0);
  });
  return (
    <>
      <Box size={[1.9, 0.36, 3]} position={[0, 0.36, 0]} color={RED} />
      <Box size={[1.9, 1.25, 0.16]} position={[0, 0.75, -1.45]} color={RED} r={0.08} />
      <Box size={[1.76, 0.3, 2.8]} position={[0, 0.6, 0.04]} color={WHITE} r={0.12} />
      <group ref={pillow}>
        <Box size={[1.2, 0.26, 0.6]} color="#f3efe8" r={0.12} />
      </group>
      <group ref={duvet}>
        <Box size={[1.96, 0.24, 1.9]} color={BLUE} r={0.11} />
        <Box size={[1.98, 0.26, 0.34]} position={[0, 0.02, -0.86]} color={WHITE} r={0.12} />
      </group>
    </>
  );
}

function Dog({ done }: { done: boolean }) {
  const head = useRef<Group>(null!);
  const tail = useRef<Group>(null!);
  const food = useRef<Group>(null!);
  usePose(done, 1.6, (p) => {
    const eating = Math.sin(p * Math.PI);
    head.current.rotation.x = eating * 0.75 + Math.sin(p * 30) * 0.08 * eating;
    tail.current.rotation.set(-0.7, 0, Math.sin(p * 44) * 0.6 * eating);
    food.current.scale.setScalar(Math.max(0.001, Math.min(1, p * 3)));
  });
  return (
    <>
      <Box size={[0.66, 0.56, 1.05]} position={[0, 0.6, -0.2]} color={WOOD} r={0.2} />
      {[-0.2, 0.2].map((x) =>
        [-0.55, 0.16].map((z) => <Box key={`${x}${z}`} size={[0.2, 0.42, 0.22]} position={[x, 0.22, z]} color={WOOD} r={0.08} />)
      )}
      <group ref={head} position={[0, 0.86, 0.3]}>
        <Box size={[0.52, 0.12, 0.3]} position={[0, -0.02, 0]} color={RED} r={0.05} />
        <Box size={[0.66, 0.58, 0.54]} position={[0, 0.32, 0.14]} color={WOOD} r={0.18} />
        <Box size={[0.34, 0.26, 0.3]} position={[0, 0.2, 0.48]} color="#f0dcc2" r={0.1} />
        <Ball scale={0.065} position={[0, 0.3, 0.63]} color={DARK} />
        {[-1, 1].map((side) => (
          <group key={side}>
            <Ball scale={0.045} position={[side * 0.17, 0.42, 0.41]} color={DARK} />
            <Box size={[0.14, 0.46, 0.28]} position={[side * 0.36, 0.34, 0.08]} rotation={[0, 0, side * 0.18]} color={DARK} r={0.06} />
          </group>
        ))}
      </group>
      <group ref={tail} position={[0, 0.8, -0.68]}>
        <Box size={[0.12, 0.44, 0.12]} position={[0, 0.2, 0]} color={WOOD} r={0.05} />
      </group>
      <Tube top={0.34} bottom={0.4} height={0.2} position={[0, 0.1, 0.98]} color={BLUE} />
      <Tube top={0.28} height={0.02} position={[0, 0.2, 0.98]} color="#3f8fb3" />
      <group ref={food} position={[0, 0.2, 0.98]}>
        <Ball scale={[0.26, 0.12, 0.26]} color={DARK} />
      </group>
    </>
  );
}

const LEAVES = [0, 1, 2, 3, 4, 5, 6];
const THIRSTY = new Color("#a89a4e");
const FRESH = new Color(GREEN);

function Plant({ done }: { done: boolean }) {
  const leaves = useRef<(Group | null)[]>([]);
  const flower = useRef<Group>(null!);
  usePose(done, 0.9, (p) => {
    leaves.current.forEach((leaf, i) => {
      leaf!.rotation.set(0, 0, lerp(2.1, 0.45 + (i % 3) * 0.22, p));
      leaf!.scale.setScalar(lerp(0.75, 1.1, p));
      ((leaf!.children[0] as Mesh).material as MeshStandardMaterial).color.lerpColors(THIRSTY, FRESH, p);
    });
    flower.current.scale.setScalar(Math.max(0.001, p));
    flower.current.position.y = lerp(0.8, 1.75, p);
  });
  return (
    <>
      <Tube top={0.42} bottom={0.32} height={0.6} position={[0, 0.3, 0]} color={RED} />
      <Tube top={0.46} height={0.14} position={[0, 0.58, 0]} color={RED} />
      <Tube top={0.38} height={0.04} position={[0, 0.65, 0]} color={DARK} />
      <Tube top={0.035} height={0.5} position={[0, 0.8, 0]} color={GREEN} />
      {LEAVES.map((i) => (
        <group key={i} position={[0, 0.85, 0]} rotation={[0, (i / LEAVES.length) * Math.PI * 2, 0]}>
          <group ref={(g) => void (leaves.current[i] = g)}>
            <Ball scale={[0.05, 0.42, 0.15]} position={[0, 0.42, 0]} color={GREEN} />
          </group>
        </group>
      ))}
      <group ref={flower}>
        <Tube top={0.03} height={0.9} position={[0, -0.45, 0]} color={GREEN} />
        {[0, 1, 2, 3, 4].map((i) => {
          const a = (i / 5) * Math.PI * 2;
          return <Ball key={i} scale={0.12} position={[Math.sin(a) * 0.15, Math.cos(a) * 0.15, 0.04]} color={CORAL} />;
        })}
        <Ball scale={0.1} position={[0, 0, 0.1]} color={YELLOW} />
      </group>
    </>
  );
}

const TOYS: { from: Vec; to: Vec; turn: number }[] = [
  { from: [1.65, 0.24, 0.35], to: [-0.3, 0.55, 0.05], turn: 1.2 },
  { from: [1.1, 0.2, 1.05], to: [0.26, 0.56, 0.12], turn: 2.4 },
  { from: [2.2, 0.2, 1], to: [0.05, 0.62, -0.2], turn: 0.5 },
];

function Toys({ done }: { done: boolean }) {
  const toys = useRef<(Group | null)[]>([]);
  usePose(done, 1.1, (p) => {
    toys.current.forEach((toy, i) => {
      const { from, to, turn } = TOYS[i];
      const own = MathUtils.clamp(p * 1.5 - i * 0.25, 0, 1); // one after the other
      const [x, y, z] = between(from, to, own);
      toy!.position.set(x, y + Math.sin(own * Math.PI) * 1.3, z);
      toy!.rotation.set(own * Math.PI * 2, turn, 0);
    });
  });
  return (
    <>
      <Box size={[1.4, 0.1, 0.95]} position={[0, 0.06, 0]} color={YELLOW} r={0.04} />
      {[-0.44, 0.44].map((z) => (
        <Box key={z} size={[1.4, 0.62, 0.1]} position={[0, 0.33, z]} color={YELLOW} r={0.04} />
      ))}
      {[-0.66, 0.66].map((x) => (
        <Box key={x} size={[0.1, 0.62, 0.95]} position={[x, 0.33, 0]} color={YELLOW} r={0.04} />
      ))}
      <group ref={(g) => void (toys.current[0] = g)}>
        <Ball scale={0.24} color={CORAL} />
      </group>
      <group ref={(g) => void (toys.current[1] = g)}>
        <Box size={[0.38, 0.38, 0.38]} color={GREEN} />
      </group>
      <group ref={(g) => void (toys.current[2] = g)}>
        <Box size={[0.38, 0.38, 0.38]} color={BLUE} />
      </group>
    </>
  );
}

/** Same outline as components/star.tsx, with some thickness. */
function useStarGeometry() {
  return useMemo(() => {
    const shape = new Shape();
    shape.moveTo(0, 1);
    for (const [x, y] of [[1, 0], [0, -1], [-1, 0], [0, 1]]) {
      const [px, py] = [shape.currentPoint.x, shape.currentPoint.y];
      shape.quadraticCurveTo((px + x) * 0.17, (py + y) * 0.17, x, y);
    }
    return new ExtrudeGeometry(shape, { depth: 0.22, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 14 });
  }, []);
}

const slot = (i: number): Vec => [0.27 + i * 0.42, 2.25, -2.85];

function EarnedStar({ done, from, to }: { done: boolean; from: Vec; to: Vec }) {
  const star = useRef<Mesh>(null!);
  const geometry = useStarGeometry();
  usePose(done, 1.3, (p) => {
    const [x, y, z] = between(from, to, p);
    star.current.position.set(x, y + Math.sin(p * Math.PI) * 0.9, z + Math.sin(p * Math.PI) * 0.8);
    star.current.rotation.y = (1 - p) * Math.PI * 4;
    star.current.scale.setScalar(p < 0.3 ? p + 0.001 : lerp(0.42, 0.19, (p - 0.3) / 0.7));
    star.current.visible = p > 0;
  });
  return (
    <mesh ref={star} geometry={geometry} castShadow>
      <meshStandardMaterial color={YELLOW} roughness={0.5} />
    </mesh>
  );
}

function Furniture() {
  return (
    <>
      <Box size={[6.4, 0.3, 6.4]} position={[0, -0.15, 0]} color="#e6c79c" r={0.1} />
      <Box size={[6.4, 4, 0.24]} position={[0, 1.7, -3.1]} color="#f4e9d8" />
      <Box size={[0.24, 4, 6.4]} position={[-3.1, 1.7, 0]} color="#ecdcc4" />
      <Tube top={1.55} height={0.05} position={[0.75, 0.03, 0.75]} color={LAVENDER} />
      <Tube top={1.2} height={0.06} position={[0.75, 0.035, 0.75]} color="#cdbdec" />
      {/* Window */}
      <Box size={[0.1, 1.5, 1.7]} position={[-2.96, 2.3, 1.1]} color={WHITE} />
      <Box size={[0.1, 1.26, 1.46]} position={[-2.93, 2.3, 1.1]} color="#bfe3f2" r={0.03} />
      <Box size={[0.1, 1.3, 0.08]} position={[-2.9, 2.3, 1.1]} color={WHITE} r={0.03} />
      <Box size={[0.1, 0.08, 1.5]} position={[-2.9, 2.3, 1.1]} color={WHITE} r={0.03} />
      {/* The chore chart */}
      <Box size={[1.9, 1.15, 0.08]} position={[0.9, 2.35, -2.95]} color={WHITE} r={0.04} />
      <Box size={[1.9, 0.26, 0.1]} position={[0.9, 2.8, -2.94]} color={RED} r={0.04} />
      {CHORES.map((c, i) => (
        <Box key={c.id} size={[0.34, 0.34, 0.05]} position={[slot(i)[0], 2.25, -2.9]} color="#e9e4dc" r={0.02} />
      ))}
      {/* Bedside table with a lamp */}
      <Box size={[0.7, 0.62, 0.66]} position={[-0.35, 0.31, -2.55]} color={WOOD} />
      <Tube top={0.17} height={0.05} position={[-0.35, 0.65, -2.55]} color={DARK} />
      <Tube top={0.03} height={0.4} position={[-0.35, 0.85, -2.55]} color={DARK} />
      <Tube top={0.16} bottom={0.3} height={0.32} position={[-0.35, 1.15, -2.55]} color={YELLOW} />
    </>
  );
}

/** Keeps the whole room in view, whatever shape the canvas is. */
function Fit() {
  const get = useThree((state) => state.get);
  const { width, height } = useThree((state) => state.size);
  useEffect(() => {
    const camera = get().camera as PerspectiveCamera;
    const across = Math.atan(Math.tan(MathUtils.degToRad(20)) / (width / height));
    camera.fov = MathUtils.radToDeg(2 * Math.max(MathUtils.degToRad(16.5), across));
    camera.lookAt(0, 0.95, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [get, width, height]);
  return null;
}

/** Turns the room towards wherever the pointer or finger asked for. */
function Turntable({ angle, children }: { angle: RefObject<number>; children: ReactNode }) {
  const group = useRef<Group>(null!);
  useFrame((_, delta) => {
    const now = group.current.rotation;
    now.y = MathUtils.damp(now.y, angle.current, 7, Math.min(delta, 0.05));
    if (Math.abs(now.y - angle.current) > 0.001) invalidate();
  });
  return <group ref={group}>{children}</group>;
}

const PLACES: Record<ChoreId, { position: Vec; Thing: (props: { done: boolean }) => ReactNode }> = {
  bed: { position: [-1.85, 0, -1.35], Thing: Bed },
  dog: { position: [1.7, 0, 0.7], Thing: Dog },
  plant: { position: [2.35, 0, -2.3], Thing: Plant },
  toys: { position: [-2.15, 0, 1.85], Thing: Toys },
};

export function Room() {
  const [done, setDone] = useState<ChoreId[]>([]);
  const [hot, setHot] = useState<ChoreId | null>(null);
  const [supported] = useState(() => !!document.createElement("canvas").getContext("webgl2"));
  const dragged = useRef(0);
  const angle = useRef(0);
  const calm = useReducedMotion();

  const toggle = (id: ChoreId) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  const points = CHORES.reduce((sum, c) => sum + (done.includes(c.id) ? c.points : 0), 0);

  // The canvas sleeps until asked, and state changes above do not reach its frame loop on their own.
  useEffect(() => invalidate(), [done, hot]);

  function turn(e: React.PointerEvent<HTMLDivElement>) {
    if (e.buttons) dragged.current = MathUtils.clamp(dragged.current + e.movementX * 0.007, -0.65, 0.65);
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const lean = calm || e.pointerType !== "mouse" ? 0 : ((e.clientX - left) / width - 0.5) * 0.16;
    angle.current = dragged.current + lean;
    invalidate();
  }

  return (
    <div className="flex h-full flex-col">
      <div
        aria-hidden
        onPointerMove={turn}
        className={cn(
          "min-h-0 flex-1 touch-pan-y select-none",
          hot ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
        )}
      >
        {supported ? (
          <Canvas
            flat
            shadows="percentage"
            frameloop="demand"
            dpr={[1, 2]}
            camera={{ position: [9.4, 7.4, 9.4] }}
            // The wrapper decides the cursor.
            style={{ cursor: "inherit" }}
          >
            <Fit />
            <hemisphereLight args={["#ffffff", "#f3dfc4", 2.5]} />
            <directionalLight
              castShadow
              position={[5, 9, 4]}
              intensity={2.1}
              shadow-mapSize={[2048, 2048]}
              shadow-camera-left={-6}
              shadow-camera-right={6}
              shadow-camera-top={6}
              shadow-camera-bottom={-6}
              shadow-normalBias={0.04}
              shadow-radius={5}
            />
            <Turntable angle={angle}>
              <Furniture />
              {CHORES.map(({ id, from }, i) => {
                const { position, Thing } = PLACES[id];
                const isDone = done.includes(id);
                return (
                  <group key={id}>
                    <Tappable position={position} hot={hot === id} onTap={() => toggle(id)} onHover={(on) => setHot(on ? id : null)}>
                      <Thing done={isDone} />
                    </Tappable>
                    <EarnedStar done={isDone} from={from} to={slot(i)} />
                  </group>
                );
              })}
            </Turntable>
          </Canvas>
        ) : (
          <div className="grid h-full place-items-center">
            <Star className="size-40" />
          </div>
        )}
      </div>

      {/* The same four chores as buttons, for keyboards and screen readers, and as a hint of what to tap. */}
      <div className="grid gap-3 px-5 pb-6 sm:px-8">
        <div className="flex flex-wrap gap-2 lg:justify-center">
          {CHORES.map((c) => {
            const on = done.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(c.id)}
                onPointerEnter={() => setHot(c.id)}
                onPointerLeave={() => setHot(null)}
                className={cn(
                  "flex h-9 items-center gap-2 rounded-lg border bg-surface pr-3 pl-2.5 text-[13px] font-medium transition-colors hover:bg-raised",
                  hot === c.id && "bg-raised",
                  on && "text-secondary"
                )}
              >
                <Star outline={!on} className={cn("size-4", !on && "text-muted")} />
                {c.label}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="text-[13px] text-muted tabular-nums lg:text-center">
          {done.length === 0
            ? "Tap a chore to get it done, drag to look around"
            : done.length === CHORES.length
              ? `All done, ${points} points on the chart. Tap again to mess it up`
              : `${done.length} of ${CHORES.length} done, ${points} points on the chart`}
        </p>
      </div>
    </div>
  );
}
