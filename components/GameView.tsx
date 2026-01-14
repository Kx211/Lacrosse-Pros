
import React, { Suspense, useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree, ThreeElements } from '@react-three/fiber';
import { Sky, PointerLockControls, PerspectiveCamera, Environment, Box, Ring, Sphere, Cylinder, Text, useProgress, Plane, Capsule } from '@react-three/drei';
import * as THREE from 'three';
import { Team, CustomPlayer, GameState } from '../types';
import { 
  FIELD_WIDTH, 
  FIELD_LENGTH, 
  GOAL_WIDTH, 
  GOAL_HEIGHT, 
  CREASE_RADIUS, 
  PLAYER_HEIGHT, 
  WALK_SPEED, 
  SPRINT_SPEED,
  AI_DEFENSE_SPEED,
  AI_SPEED,
  GOALIE_SAVE_RADIUS,
  BALL_RADIUS,
  GRAVITY,
  AIR_DRAG,
  BOUNCE_RESTITUTION,
  GROUND_FRICTION,
  AI_CHECK_DISTANCE,
  AI_CHECK_FORCE,
  AI_CHECK_COOLDOWN,
  AI_SHOOT_RANGE,
  AI_SEPARATION_DISTANCE
} from '../constants';

// Fix: Add type augmentation for Three.js intrinsic elements to allow lowercase tags like <group /> and <mesh /> in TSX
declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

export interface GameViewProps {
  gameState: GameState;
  playerTeam: Team;
  opponentTeam: Team;
  customPlayer: CustomPlayer;
  score: { player: number; opponent: number };
  time: number;
  crowdExcitement?: number;
  isLimpMode?: boolean;
  onGoal: (isPlayer: boolean) => void;
  onSave: () => void;
  onShotPowerChange: (power: number) => void;
  onOutOfBounds: (closestIsPlayer: boolean) => void;
  onFaceoffWin: (isPlayer: boolean) => void;
}

const LacrosseStickHead: React.FC<{ color: string }> = ({ color }) => (
  <group position={[0, 1.25, 0]}>
    <Cylinder position={[0, 0, 0]} args={[0.04, 0.05, 0.25]} castShadow>
      <meshStandardMaterial color="#333" />
    </Cylinder>
    <Box position={[0.13, 0.25, 0.05]} rotation={[0, 0, -0.2]} args={[0.03, 0.6, 0.08]} castShadow>
      <meshStandardMaterial color={color} />
    </Box>
    <Box position={[-0.13, 0.25, 0.05]} rotation={[0, 0, 0.2]} args={[0.03, 0.6, 0.08]} castShadow>
      <meshStandardMaterial color={color} />
    </Box>
    <Box position={[0, 0.55, 0.08]} rotation={[0.4, 0, 0]} args={[0.32, 0.05, 0.1]} castShadow>
      <meshStandardMaterial color={color} />
    </Box>
    <Plane position={[0, 0.25, -0.02]} rotation={[0, 0, 0]} args={[0.22, 0.5]}>
      <meshStandardMaterial color="white" wireframe transparent opacity={0.4} />
    </Plane>
  </group>
);

const Goalie: React.FC<{ team: Team; position: [number, number, number]; ballPos: THREE.Vector3; ballVel: THREE.Vector3; onSave: () => void }> = ({ team, position, ballPos, ballVel, onSave }) => {
  const ref = useRef<THREE.Group>(null);
  const [saveType, setSaveType] = useState<'IDLE' | 'HIGH' | 'LOW' | 'MID' | 'KICK'>('IDLE');

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();

    const goalZ = position[2];
    const timeToGoal = Math.abs((goalZ - ballPos.z) / (ballVel.z || 0.001));
    let targetX = ballPos.x + (ballVel.x * timeToGoal);
    let targetY = ballPos.y + (ballVel.y * timeToGoal) - (0.5 * GRAVITY * timeToGoal * timeToGoal);
    
    targetX = THREE.MathUtils.clamp(targetX, -GOAL_WIDTH/2 - 0.5, GOAL_WIDTH/2 + 0.5);
    targetY = THREE.MathUtils.clamp(targetY, 0, GOAL_HEIGHT);

    const dist = ref.current.position.distanceTo(ballPos);
    const reactFactor = dist < 25 ? 0.25 : 0.1;

    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, targetX, reactFactor);
    
    if (dist < 7 && ballVel.length() > 0.4) {
      if (targetY > 4.5) setSaveType('HIGH');
      else if (targetY < 1.5) setSaveType('LOW');
      else if (Math.abs(targetX - ref.current.position.x) > 1.8) setSaveType('KICK');
      else setSaveType('MID');
    } else {
      setSaveType('IDLE');
    }

    const stick = ref.current.getObjectByName('goalieStick');
    if (stick) {
      if (saveType === 'HIGH') stick.rotation.z = Math.PI / 3.5;
      else if (saveType === 'LOW') stick.rotation.z = -Math.PI / 3.5;
      else if (saveType === 'KICK') stick.rotation.z = Math.PI / 2.5;
      else stick.rotation.z = Math.sin(t * 3) * 0.15;
    }
  });

  return (
    <group ref={ref} position={position}>
      <Sphere name="goalieHead" position={[0, 2.3, 0]} args={[0.32]} castShadow>
        <meshStandardMaterial color="#111" metalness={0.8} />
      </Sphere>
      <Box position={[0, 1.15, 0]} args={[1.3, 1.9, 0.7]} castShadow>
        <meshStandardMaterial color={team.color} />
      </Box>
      <group name="goalieStick" position={[0.75, 1.2, 0.35]}>
         <Cylinder castShadow args={[0.04, 0.04, 3.0]}><meshStandardMaterial color="#333" /></Cylinder>
         <Box position={[0, 1.5, 0]} args={[0.7, 1.1, 0.12]}><meshStandardMaterial color="white" wireframe /></Box>
      </group>
    </group>
  );
};

const AIPlayer: React.FC<{ 
  id: string,
  team: Team; 
  position: [number, number, number]; 
  ballPos: THREE.Vector3; 
  ballVel: THREE.Vector3; 
  ballPossession: string, 
  name: string, 
  isOpponent: boolean, 
  onCheck: () => void, 
  onAIShoot: (id: string, targetPos: THREE.Vector3) => void,
  setRef: (id: string, ref: THREE.Group) => void 
}> = ({ id, team, position, ballPos, ballVel, ballPossession, name, isOpponent, onCheck, onAIShoot, setRef }) => {
  const ref = useRef<THREE.Group>(null!);
  const stickRef = useRef<THREE.Group>(null);
  const startPos = useMemo(() => new THREE.Vector3(...position), [position]);
  const lastCheckTime = useRef(0);
  const lastShotTime = useRef(0);
  const hasLocalPossession = ballPossession === id;

  useEffect(() => {
    if (ref.current) setRef(id, ref.current);
  }, [id, setRef]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime() * 1000;
    const distToBall = ref.current.position.distanceTo(ballPos);
    
    // Target Logic
    let target = startPos;
    let moveSpeed = AI_SPEED;

    const targetGoalZ = isOpponent ? (FIELD_LENGTH / 2 - 5) : (-FIELD_LENGTH / 2 + 5);

    if (hasLocalPossession) {
      target = new THREE.Vector3(0, 0, targetGoalZ);
      moveSpeed = SPRINT_SPEED * 0.6;

      const distToGoal = ref.current.position.distanceTo(target);
      if (distToGoal < AI_SHOOT_RANGE && t - lastShotTime.current > 3000) {
        lastShotTime.current = t;
        onAIShoot(id, target);
      }
    } else if (ballPossession === 'LOOSE' && distToBall < 15) {
      target = ballPos.clone().setY(0);
      moveSpeed = AI_DEFENSE_SPEED;
    } else if (!hasLocalPossession && ballPossession !== 'LOOSE' && ballPossession !== 'PLAYER' && !isOpponent) {
      target = startPos.clone().add(new THREE.Vector3(0, 0, -20));
    } else if (isOpponent && ballPossession === 'PLAYER') {
      target = ballPos.clone().setY(0);
      moveSpeed = AI_DEFENSE_SPEED;
    }

    ref.current.position.lerp(target, moveSpeed * 0.5);
    ref.current.lookAt(hasLocalPossession ? 0 : ballPos.x, 0, hasLocalPossession ? targetGoalZ : ballPos.z);

    if (hasLocalPossession && stickRef.current) {
      stickRef.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 10) * 0.3;
    }

    if (isOpponent && ballPossession === 'PLAYER' && distToBall < AI_CHECK_DISTANCE && t - lastCheckTime.current > AI_CHECK_COOLDOWN) {
      if (stickRef.current) {
        stickRef.current.rotation.x = -Math.PI * 0.6;
        setTimeout(() => { if (stickRef.current) stickRef.current.rotation.x = 0.5; }, 200);
      }
      lastCheckTime.current = t;
      onCheck();
    }
  });

  return (
    <group ref={ref} position={position}>
      <Text position={[0, 2.8, 0]} fontSize={0.6} color="white" anchorX="center" anchorY="middle">
        {name.toUpperCase()}
      </Text>
      <Capsule position={[0, 1.0, 0]} args={[0.38, 1.3, 4, 8]} castShadow>
        <meshStandardMaterial color={team.color} />
      </Capsule>
      <Sphere position={[0, 2.1, 0]} args={[0.28]}><meshStandardMaterial color="#000" /></Sphere>
      
      <group ref={stickRef} rotation={[0.5, 0.2, 0]} position={[0.5, 1, 0.5]}>
         <Cylinder args={[0.02, 0.02, 2]}><meshStandardMaterial color="#333" /></Cylinder>
         <Box position={[0, 1.1, 0]} args={[0.3, 0.4, 0.05]}><meshStandardMaterial color={team.color} /></Box>
         {hasLocalPossession && (
            <Sphere position={[0, 1.3, 0.1]} args={[BALL_RADIUS, 12, 12]}>
               <meshStandardMaterial color="#ffffcc" emissive="#fff" />
            </Sphere>
         )}
      </group>
    </group>
  );
};

const StickModel: React.FC<{ team: Team; hasPossession: boolean; shotPower: number; animationState: string }> = ({ team, hasPossession, shotPower, animationState }) => {
  const ref = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    
    const offset = new THREE.Vector3(0.5, -0.7, -1.0);
    offset.applyQuaternion(camera.quaternion);
    ref.current.position.copy(camera.position).add(offset);
    ref.current.quaternion.copy(camera.quaternion);

    if (animationState === 'shooting') {
      ref.current.rotateX(-Math.PI * 0.6);
    } else if (animationState === 'scooping') {
      ref.current.position.y -= 0.8;
      ref.current.rotateX(Math.PI * 0.4);
    } else if (animationState === 'passing') {
      ref.current.rotateX(-Math.PI * 0.4);
    } else if (hasPossession) {
      const cradleRotation = Math.sin(t * 14) * 0.35;
      const cradleBob = Math.abs(Math.cos(t * 14)) * 0.08;
      ref.current.rotateZ(cradleRotation);
      ref.current.position.y += cradleBob;
    }

    if (shotPower > 0) {
      ref.current.position.x += (Math.random() - 0.5) * 0.005 * shotPower;
    }
  });

  return (
    <group ref={ref}>
      <group rotation={[0.05, -0.1, 0]}>
        <Cylinder castShadow args={[0.022, 0.022, 2.6]}>
          <meshStandardMaterial color="#222" metalness={0.9} roughness={0.1} />
        </Cylinder>
        <LacrosseStickHead color={team.color} />
        {hasPossession && (
          <Sphere position={[0, 1.45, 0.1]} args={[BALL_RADIUS, 16, 16]}>
            <meshStandardMaterial color="#ffffcc" emissive="#fff" emissiveIntensity={0.3} />
          </Sphere>
        )}
      </group>
    </group>
  );
};

const LacrosseGoal: React.FC<{ position: [number, number, number], rotation: [number, number, number] }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <Cylinder position={[-GOAL_WIDTH / 2, GOAL_HEIGHT / 2, 0]} args={[0.08, 0.08, GOAL_HEIGHT]} castShadow>
      <meshStandardMaterial color="white" />
    </Cylinder>
    <Cylinder position={[GOAL_WIDTH / 2, GOAL_HEIGHT / 2, 0]} args={[0.08, 0.08, GOAL_HEIGHT]} castShadow>
      <meshStandardMaterial color="white" />
    </Cylinder>
    <Cylinder position={[0, GOAL_HEIGHT, 0]} rotation={[0, 0, Math.PI / 2]} args={[0.08, 0.08, GOAL_WIDTH]} castShadow>
      <meshStandardMaterial color="white" />
    </Cylinder>
    <Cylinder position={[0, 0, 4]} rotation={[Math.PI / 2, 0, Math.PI / 2]} args={[0.08, 0.08, GOAL_WIDTH]} castShadow>
      <meshStandardMaterial color="white" />
    </Cylinder>
    <Cylinder position={[-GOAL_WIDTH / 2, GOAL_HEIGHT / 2, 2]} rotation={[Math.PI / 4, 0, 0]} args={[0.06, 0.06, 5.8]} castShadow>
      <meshStandardMaterial color="white" />
    </Cylinder>
    <Cylinder position={[GOAL_WIDTH / 2, GOAL_HEIGHT / 2, 2]} rotation={[Math.PI / 4, 0, 0]} args={[0.06, 0.06, 5.8]} castShadow>
      <meshStandardMaterial color="white" />
    </Cylinder>
    <Box position={[0, GOAL_HEIGHT / 2, 2]} rotation={[Math.PI / 4, 0, 0]} args={[GOAL_WIDTH, 6, 0.01]}>
      <meshStandardMaterial color="white" wireframe transparent opacity={0.3} />
    </Box>
  </group>
);

const Crowd: React.FC<{ count: number, area: [number, number, number], teamColor: string, excitement: number }> = ({ count, area, teamColor, excitement }) => {
  const crowdRef = useRef<THREE.InstancedMesh>(null);
  const tempObject = new THREE.Object3D();

  const positions = useMemo(() => {
    const pos = [];
    for (let i = 0; i < count; i++) {
      pos.push([
        (Math.random() - 0.5) * area[0],
        Math.random() * area[1],
        (Math.random() - 0.5) * area[2]
      ]);
    }
    return pos;
  }, [count, area]);

  useFrame((state) => {
    if (!crowdRef.current) return;
    const t = state.clock.getElapsedTime();
    const multiplier = 1 + (excitement * 4);
    const speed = 2.5 * (1 + excitement * 2);

    for (let i = 0; i < count; i++) {
      const [x, y, z] = positions[i];
      const bounce = Math.sin(t * speed + i) * 0.12 * multiplier;
      tempObject.position.set(x, y + bounce, z);
      tempObject.scale.set(0.4, 0.6, 0.4);
      tempObject.updateMatrix();
      crowdRef.current.setMatrixAt(i, tempObject.matrix);
    }
    crowdRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={crowdRef} args={[null as any, null as any, count]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={teamColor} />
    </instancedMesh>
  );
};

const Jumbotron: React.FC<{ 
  playerTeam: Team, 
  opponentTeam: Team, 
  score: { player: number, opponent: number }, 
  time: number, 
  position: [number, number, number], 
  rotation: [number, number, number] 
}> = ({ playerTeam, opponentTeam, score, time, position, rotation }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <group position={position} rotation={rotation}>
      <Box args={[40, 20, 1]}>
        <meshStandardMaterial color="#000" />
      </Box>
      <group position={[0, 0, 0.6]}>
        <Text position={[-12, 4, 0]} fontSize={3} color="white">{playerTeam.id.slice(0, 3).toUpperCase()}</Text>
        <Text position={[12, 4, 0]} fontSize={3} color="white">{opponentTeam.id.slice(0, 3).toUpperCase()}</Text>
        <Text position={[-12, -2, 0]} fontSize={6} color="#3b82f6">{score.player}</Text>
        <Text position={[12, -2, 0]} fontSize={6} color="#ef4444">{score.opponent}</Text>
        <Text position={[0, 0, 0]} fontSize={5} color="#fbbf24">{formatTime(time)}</Text>
      </group>
    </group>
  );
};

const Stadium: React.FC<{ playerTeam: Team, opponentTeam: Team, score: { player: number, opponent: number }, time: number, excitement: number }> = ({ playerTeam, opponentTeam, score, time, excitement }) => (
  <group>
    {[-1, 1].map(side => (
      <group key={side} position={[side * (FIELD_WIDTH / 2 + 18), 0, 0]}>
        <Box args={[12, 22, FIELD_LENGTH + 40]} position={[0, 9, 0]}><meshStandardMaterial color="#111" /></Box>
        {[1, 2, 3, 4, 5, 6, 7, 8].map(step => (
           <group key={step} position={[side * -1.8 * step, step * 2.2, 0]}>
             <Box args={[16, 1.2, FIELD_LENGTH + 40]}><meshStandardMaterial color="#222" /></Box>
             <Crowd count={40} area={[15, 2, FIELD_LENGTH + 30]} teamColor={side === -1 ? playerTeam.color : opponentTeam.color} excitement={excitement} />
           </group>
        ))}
      </group>
    ))}
    {[-1, 1].map(side => (
      <group key={side} position={[0, 0, side * (FIELD_LENGTH / 2 + 20)]}>
         <Box args={[FIELD_WIDTH + 80, 18, 20]} position={[0, 7, 0]}><meshStandardMaterial color="#111" /></Box>
         <Jumbotron playerTeam={playerTeam} opponentTeam={opponentTeam} score={score} time={time} position={[0, 20, 0]} rotation={[0, side === 1 ? Math.PI : 0, 0]} />
      </group>
    ))}
  </group>
);

const Scene: React.FC<GameViewProps> = (props) => {
  const { gameState, playerTeam, opponentTeam, customPlayer, score, time, crowdExcitement: excitement = 0, isLimpMode, onGoal, onSave, onShotPowerChange, onOutOfBounds, onFaceoffWin } = props;
  const [possession, setPossession] = useState<string>('LOOSE');
  const [shotPower, setShotPower] = useState(0);
  const [anim, setAnim] = useState('idle');
  const ballPos = useRef(new THREE.Vector3(0, 0.3, 0));
  const ballVel = useRef(new THREE.Vector3(0, 0, 0));
  const ballRef = useRef<THREE.Mesh>(null);
  const keys = useRef<{ [key: string]: boolean }>({});
  const aiPlayerRefs = useRef<Record<string, THREE.Group | undefined>>({});
  const { camera } = useThree() as any;

  // Frame throttling for Limp Mode (2 FPS = ~500ms between updates)
  const lastUpdateRef = useRef(0);
  const frameSkipCounter = useRef(0);

  const teammates = useMemo(() => [
    { id: 'tm1', pos: [-18, 0, -25] as [number, number, number], name: customPlayer.teammateNames[0] },
    { id: 'tm2', pos: [18, 0, -25] as [number, number, number], name: customPlayer.teammateNames[1] },
    { id: 'tm3', pos: [-22, 0, 15] as [number, number, number], name: customPlayer.teammateNames[2] },
    { id: 'tm4', pos: [22, 0, 15] as [number, number, number], name: customPlayer.teammateNames[3] },
  ], [customPlayer]);

  const opponents = useMemo(() => [
    { id: 'op1', pos: [15, 0, 20] as [number, number, number], name: 'Shields' },
    { id: 'op2', pos: [-15, 0, 20] as [number, number, number], name: 'Durkin' },
    { id: 'op3', pos: [20, 0, -10] as [number, number, number], name: 'Rexrode' },
    { id: 'op4', pos: [-20, 0, -10] as [number, number, number], name: 'Adams' },
  ], []);

  const setAIRef = useCallback((id: string, ref: THREE.Group) => {
    aiPlayerRefs.current[id] = ref;
  }, []);

  useEffect(() => {
    if (gameState === 'FACEOFF') {
      ballPos.current.set(0, 0.2, 0);
      ballVel.current.set(0, 0, 0);
      setPossession('LOOSE');
      camera.position.set(0, PLAYER_HEIGHT, 8);
      camera.lookAt(0, 0, 0);
    }
  }, [gameState, camera]);

  const handleAIShoot = useCallback((id: string, targetPos: THREE.Vector3) => {
     if (possession !== id) return;
     const aiRef = aiPlayerRefs.current[id];
     if (!aiRef) return;

     setPossession('LOOSE');
     const shotDir = new THREE.Vector3().subVectors(targetPos, aiRef.position).normalize();
     shotDir.x += (Math.random() - 0.5) * 0.2;
     shotDir.y = 0.3;
     
     ballPos.current.copy(aiRef.position).add(new THREE.Vector3(0, 1.5, 0));
     ballVel.current.copy(shotDir).multiplyScalar(1.5 + Math.random());
  }, [possession]);

  const calculateClosestToBall = () => {
    const cam = camera as any;
    const playerDist = cam.position.distanceTo(ballPos.current);
    let minAIDist = Infinity;
    let closestId = 'PLAYER';

    Object.entries(aiPlayerRefs.current).forEach(([id, ref]) => {
      const aiRef = ref as any;
      if (aiRef) {
        const dist = aiRef.position.distanceTo(ballPos.current);
        if (dist < minAIDist) {
          minAIDist = dist;
          closestId = id;
        }
      }
    });

    if (minAIDist < playerDist) {
      return closestId;
    }
    return 'PLAYER';
  };

  const handleAICheck = () => {
    if (possession === 'PLAYER') {
      setPossession('LOOSE');
      ballVel.current.set((Math.random() - 0.5) * AI_CHECK_FORCE, 0.3, (Math.random() - 0.5) * AI_CHECK_FORCE);
      const sfx = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
      sfx.volume = 0.3;
      sfx.play().catch(() => {});
    }
  };

  useEffect(() => {
    const applyLag = (fn: () => void) => {
      if (isLimpMode) {
        setTimeout(fn, 1000); // 1000ms ping simulation
      } else {
        fn();
      }
    };

    const down = (e: KeyboardEvent) => {
      applyLag(() => {
        keys.current[e.code] = true;
        if (gameState === 'FACEOFF' && e.code === 'KeyR') {
          const win = Math.random() > 0.4;
          onFaceoffWin(win);
          if (win) setPossession('PLAYER');
        }
        if (e.code === 'KeyR' && possession === 'LOOSE') {
          setAnim('scooping');
          setTimeout(() => setAnim('idle'), 500);
          if (camera.position.distanceTo(ballPos.current) < 5) setPossession('PLAYER');
        }
        if (e.code === 'KeyT' && possession === 'PLAYER') {
          setAnim('passing');
          setTimeout(() => setAnim('idle'), 400);
          const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
          ballVel.current.copy(dir).multiplyScalar(1.6);
          ballVel.current.y += 0.08;
          setPossession('LOOSE');
        }
      });
    };
    const up = (e: KeyboardEvent) => applyLag(() => (keys.current[e.code] = false));
    const mdown = (e: MouseEvent) => applyLag(() => { if (possession === 'PLAYER' && e.button === 0) setShotPower(1); });
    const mup = (e: MouseEvent) => {
      applyLag(() => {
        if (possession === 'PLAYER' && e.button === 0 && shotPower > 0) {
          const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
          setAnim('shooting');
          const finalPower = 1.0 + (power / 100) * 2.5;
          ballVel.current.copy(dir).multiplyScalar(finalPower);
          ballVel.current.y += 0.15;
          setTimeout(() => { setAnim('idle'); onShotPowerChange(0); }, 400);
          setShotPower(0); setPossession('LOOSE');
        }
      });
    };
    const power = shotPower;
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('mousedown', mdown);
    window.addEventListener('mouseup', mup);
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up);
      window.removeEventListener('mousedown', mdown); window.removeEventListener('mouseup', mup);
    };
  }, [possession, shotPower, camera, gameState, onFaceoffWin, onShotPowerChange, isLimpMode]);

  useFrame((state) => {
    const now = performance.now();
    // Simulate 2 FPS if in Limp Mode
    if (isLimpMode && now - lastUpdateRef.current < 500) {
      return;
    }
    lastUpdateRef.current = now;

    if (gameState === 'GOAL' || gameState === 'OUT_OF_BOUNDS') return;

    const entries = Object.entries(aiPlayerRefs.current) as [string, any][];
    for (let i = 0; i < entries.length; i++) {
       const [idA, refA] = entries[i];
       if (!refA) continue;
       
       for (let j = i + 1; j < entries.length; j++) {
          const [idB, refB] = entries[j];
          if (!refB) continue;

          const dist = refA.position.distanceTo(refB.position);
          if (dist < AI_SEPARATION_DISTANCE) {
             const push = new THREE.Vector3().subVectors(refA.position, refB.position).normalize().multiplyScalar(0.05);
             refA.position.add(push);
             refB.position.sub(push);
          }
       }

       const distToPlayer = refA.position.distanceTo(camera.position);
       if (distToPlayer < AI_SEPARATION_DISTANCE) {
          const push = new THREE.Vector3().subVectors(refA.position, camera.position).normalize().multiplyScalar(0.05);
          refA.position.add(push);
       }

       if (possession === 'LOOSE' && refA.position.distanceTo(ballPos.current) < 2.0) {
          setPossession(idA);
       }
    }

    if (gameState === 'GAME') {
      const speed = keys.current['ShiftLeft'] ? SPRINT_SPEED : WALK_SPEED;
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      forward.y = 0; right.y = 0;
      forward.normalize(); right.normalize();

      const move = new THREE.Vector3(0, 0, 0);
      if (keys.current['KeyW']) move.add(forward);
      if (keys.current['KeyS']) move.sub(forward);
      if (keys.current['KeyA']) move.sub(right);
      if (keys.current['KeyD']) move.add(right);
      
      const moveScale = isLimpMode ? 30 : 1; // Compensate movement for frame skips
      if (move.length() > 0) camera.position.add(move.normalize().multiplyScalar(speed * moveScale));

      camera.position.x = Math.max(-FIELD_WIDTH/2 - 5, Math.min(FIELD_WIDTH/2 + 5, camera.position.x));
      camera.position.z = Math.max(-FIELD_LENGTH/2 - 10, Math.min(FIELD_LENGTH/2 + 10, camera.position.z));
    }
    
    camera.position.y = PLAYER_HEIGHT;

    if (possession === 'LOOSE') {
      // Multiply physics steps in Limp Mode to keep ball moving
      const physicsSteps = isLimpMode ? 30 : 1;
      for (let s = 0; s < physicsSteps; s++) {
        ballPos.current.add(ballVel.current);
        ballVel.current.multiplyScalar(AIR_DRAG);
        ballVel.current.y -= GRAVITY;

        if (ballPos.current.y < BALL_RADIUS) {
          ballPos.current.y = BALL_RADIUS;
          ballVel.current.y *= -BOUNCE_RESTITUTION;
          ballVel.current.x *= GROUND_FRICTION;
          ballVel.current.z *= GROUND_FRICTION;
          ballVel.current.x += (Math.random() - 0.5) * 0.02;
          ballVel.current.z += (Math.random() - 0.5) * 0.02;
        }
      }

      if (Math.abs(ballPos.current.x) > FIELD_WIDTH/2 + 2 || Math.abs(ballPos.current.z) > FIELD_LENGTH/2 + 5) {
        const closestId = calculateClosestToBall();
        onOutOfBounds(closestId === 'PLAYER');
        
        if (closestId === 'PLAYER') {
          setPossession('PLAYER');
          ballPos.current.set(camera.position.x, 1, camera.position.z);
        } else {
          setPossession(closestId);
          const ref = aiPlayerRefs.current[closestId] as any;
          if (ref) ballPos.current.copy(ref.position).add(new THREE.Vector3(0, 1, 0));
        }
        ballVel.current.set(0, 0, 0);
      }

      const oppGoaliePos = new THREE.Vector3(0, 1, -FIELD_LENGTH/2 + 5);
      if (ballPos.current.distanceTo(oppGoaliePos) < GOALIE_SAVE_RADIUS && ballVel.current.z < 0) {
          ballVel.current.multiplyScalar(-0.75);
          ballVel.current.y += 0.2;
          onSave();
      }

      if (ballPos.current.z < -FIELD_LENGTH/2 + 5 && Math.abs(ballPos.current.x) < GOAL_WIDTH/2 && ballPos.current.y < GOAL_HEIGHT) {
        onGoal(true);
      }
      if (ballPos.current.z > FIELD_LENGTH/2 - 5 && Math.abs(ballPos.current.x) < GOAL_WIDTH/2 && ballPos.current.y < GOAL_HEIGHT) {
        onGoal(false);
      }
    } else if (possession === 'PLAYER') {
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      ballPos.current.copy(camera.position).add(forward.multiplyScalar(0.8)).setY(PLAYER_HEIGHT - 0.5);
      if (shotPower > 0 && shotPower < 100) {
        const next = Math.min(100, shotPower + (isLimpMode ? 90 : 3.0));
        setShotPower(next); onShotPowerChange(next);
      }
    } else {
      const holderRef = aiPlayerRefs.current[possession] as any;
      if (holderRef) {
         ballPos.current.copy(holderRef.position).add(new THREE.Vector3(0, 1.4, 0.5).applyQuaternion(holderRef.quaternion));
      } else {
         setPossession('LOOSE');
      }
    }

    if (ballRef.current) {
      ballRef.current.position.copy(ballPos.current);
      if (ballRef.current.material instanceof THREE.MeshStandardMaterial) {
        ballRef.current.material.emissiveIntensity = 0.6 + Math.sin(Date.now() * 0.01) * 0.4;
      }
    }
  });

  return (
    <>
      <Suspense fallback={null}>
        <Environment preset="night" />
        <Sky distance={450000} sunPosition={[0, -1, 0]} />
      </Suspense>
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 40, 10]} intensity={1.5} castShadow />

      <PerspectiveCamera makeDefault position={[0, PLAYER_HEIGHT, 50]} fov={75} />
      <PointerLockControls />
      
      <StickModel team={playerTeam} hasPossession={possession === 'PLAYER'} shotPower={shotPower} animationState={anim} />

      {teammates.map((t) => (
        <AIPlayer 
          key={t.id} 
          id={t.id}
          team={playerTeam} 
          position={t.pos} 
          ballPos={ballPos.current} 
          ballVel={ballVel.current} 
          ballPossession={possession} 
          name={t.name} 
          isOpponent={false} 
          onCheck={() => {}} 
          onAIShoot={handleAIShoot}
          setRef={setAIRef} 
        />
      ))}
      {opponents.map((o) => (
        <AIPlayer 
          key={o.id} 
          id={o.id}
          team={opponentTeam} 
          position={o.pos} 
          ballPos={ballPos.current} 
          ballVel={ballVel.current} 
          ballPossession={possession} 
          name={o.name} 
          isOpponent={true} 
          onCheck={handleAICheck} 
          onAIShoot={handleAIShoot}
          setRef={setAIRef} 
        />
      ))}

      <Goalie team={opponentTeam} position={[0, 0, -FIELD_LENGTH/2 + 5]} ballPos={ballPos.current} ballVel={ballVel.current} onSave={onSave} />
      <Goalie team={playerTeam} position={[0, 0, FIELD_LENGTH/2 - 5]} ballPos={ballPos.current} ballVel={ballVel.current} onSave={onSave} />

      <LacrosseGoal position={[0, 0, -FIELD_LENGTH/2 + 5]} rotation={[0, 0, 0]} />
      <LacrosseGoal position={[0, 0, FIELD_LENGTH/2 - 5]} rotation={[0, Math.PI, 0]} />

      <Stadium playerTeam={playerTeam} opponentTeam={opponentTeam} score={score} time={time} excitement={excitement} />

      <Plane rotation={[-Math.PI / 2, 0, 0]} receiveShadow args={[FIELD_WIDTH + 300, FIELD_LENGTH + 300]}>
        <meshStandardMaterial color="#050505" />
      </Plane>
      <Plane rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} args={[FIELD_WIDTH, FIELD_LENGTH]}>
        <meshStandardMaterial color="#142611" roughness={1} />
      </Plane>
      
      <group position={[0, 0.05, 0]}>
         <Ring args={[CREASE_RADIUS - 0.2, CREASE_RADIUS, 64]} rotation={[-Math.PI/2, 0, 0]} position={[0, 0, -FIELD_LENGTH/2 + 5]}><meshBasicMaterial color="white" /></Ring>
         <Ring args={[CREASE_RADIUS - 0.2, CREASE_RADIUS, 64]} rotation={[-Math.PI/2, 0, 0]} position={[0, 0, FIELD_LENGTH/2 - 5]}><meshBasicMaterial color="white" /></Ring>
         <Plane position={[0, 0, 0]} rotation={[-Math.PI/2, 0, 0]} args={[FIELD_WIDTH, 0.4]}>
            <meshBasicMaterial color="white" />
         </Plane>
         <Text position={[0, 0.2, -10]} rotation={[-Math.PI/2, 0, 0]} fontSize={5} color="white" fillOpacity={0.15}>PRO ARENA</Text>
      </group>

      <mesh ref={ballRef} castShadow visible={possession === 'LOOSE'}>
        <sphereGeometry args={[BALL_RADIUS, 16, 16]} />
        <meshStandardMaterial color="#ffffcc" emissive="#fff" emissiveIntensity={0.6} />
      </mesh>

      <fog attach="fog" args={['#000', 100, 350]} />
    </>
  );
};

const GameView: React.FC<GameViewProps> = (props) => {
  const [started, setStarted] = useState(false);
  const { progress, active } = useProgress();

  const isReady = progress >= 100 && !active;

  return (
    <div className="w-full h-full relative bg-black">
      {!started && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md transition-all p-4">
          <div className="flex flex-col items-center">
             <div className="relative mb-8">
               <h1 className="text-[8vw] font-black italic tracking-tighter text-white uppercase text-center leading-[0.85]">
                 ARENA <span className="text-blue-500">READY</span>
               </h1>
               <div className="absolute inset-0 bg-blue-600 blur-[80px] opacity-20 pointer-events-none" />
             </div>

             {(isReady) ? (
                <button 
                  onClick={() => setStarted(true)}
                  className="px-20 py-8 bg-white text-black font-black italic text-4xl uppercase tracking-tighter rounded-full shadow-[0_20px_60px_rgba(255,255,255,0.2)] hover:bg-blue-600 hover:text-white transition-all transform hover:-translate-y-2 active:scale-95 animate-in fade-in zoom-in duration-500"
                >
                  START GAME
                </button>
             ) : (
                <div className="flex flex-col items-center gap-6">
                   <div className="w-64 h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                      <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${progress}%` }} />
                   </div>
                   <p className="text-blue-400 font-black italic uppercase tracking-[0.5em] text-sm animate-pulse">Syncing: {Math.round(progress)}%</p>
                </div>
             )}
          </div>
        </div>
      )}
      
      <div className="w-full h-full">
        <Canvas shadows dpr={[1, 1.5]}>
           <Suspense fallback={null}>
             {started && <Scene {...props} />}
           </Suspense>
        </Canvas>
      </div>
      
      {props.isLimpMode && (
        <div className="absolute inset-0 pointer-events-none z-50">
          <div className="w-full h-full bg-[#00ff41]/5 opacity-10 animate-pulse pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#00ff41] font-mono text-[8px] uppercase tracking-[1em] opacity-30">
            SYSTEM INSTABILITY DETECTED // PERFORMANCE DEGRADED
          </div>
        </div>
      )}
    </div>
  );
};

export default GameView;
