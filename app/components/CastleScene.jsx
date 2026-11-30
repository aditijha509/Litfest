'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates a soft radial emerald-slate mist sprite texture on an offscreen canvas.
 */
function createMistTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(128, 178, 166, 0.30)');
  grad.addColorStop(0.38, 'rgba(84, 132, 122, 0.16)');
  grad.addColorStop(0.72, 'rgba(38, 72, 66, 0.06)');
  grad.addColorStop(1, 'rgba(8, 20, 18, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft vertical light-shaft texture for subtle volumetric emerald storm beams.
 */
function createShaftTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(138, 192, 178, 0)');
  grad.addColorStop(0.3, 'rgba(138, 192, 178, 0.13)');
  grad.addColorStop(0.75, 'rgba(88, 140, 128, 0.05)');
  grad.addColorStop(1, 'rgba(10, 24, 22, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-in';
  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.5, 'rgba(0,0,0,1)');
  hGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function seededRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Builds a dark conifer silhouette tree for close 3D foreground forest framing.
 */
function createPineTree(height, radius, mat) {
  const group = new THREE.Group();
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const coneR = radius * (1 - t * 0.55);
    const coneH = height * (0.42 - t * 0.05);
    const coneGeo = new THREE.ConeGeometry(coneR, coneH, 7);
    const cone = new THREE.Mesh(coneGeo, mat);
    cone.position.y = height * (0.22 + t * 0.62);
    cone.rotation.y = i * 0.6;
    group.add(cone);
  }
  return group;
}

/**
 * Builds a minimal dark bird silhouette for the stormy sky.
 */
function createBirdSilhouette(mat) {
  const group = new THREE.Group();
  const wingGeo = new THREE.PlaneGeometry(0.45, 0.12);
  const leftWing = new THREE.Mesh(wingGeo, mat);
  leftWing.position.set(-0.2, 0, 0);
  leftWing.rotation.z = 0.25;

  const rightWing = new THREE.Mesh(wingGeo, mat);
  rightWing.position.set(0.2, 0, 0);
  rightWing.rotation.z = -0.25;

  group.add(leftWing);
  group.add(rightWing);
  group.userData = { leftWing, rightWing };
  return group;
}

export default function CastleScene({ scrollProgressRef }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    let aspect = width / height;
    const isMobile =
      window.matchMedia('(pointer: coarse)').matches || width < 768;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x081513, 0.008);

    const getResponsiveFov = (asp, p) => {
      const mobileExtra = asp < 1.0 ? Math.min(18, (1.0 - asp) * 26) : 0;
      const zoomEase = Math.sin(Math.min(1, p / 0.86) * Math.PI * 0.5);
      return THREE.MathUtils.lerp(52 + mobileExtra, 45 + mobileExtra * 0.75, zoomEase);
    };

    const camera = new THREE.PerspectiveCamera(getResponsiveFov(aspect, 0), aspect, 0.5, 260);
    camera.position.set(0, 1.8, aspect < 0.9 ? 47 : 42);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: false,
      powerPreference: isMobile ? 'default' : 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const texLoader = new THREE.TextureLoader();
    const castleTex = texLoader.load('/hogwarts-castle.jpg');
    castleTex.colorSpace = THREE.SRGBColorSpace;
    castleTex.minFilter = THREE.LinearMipmapLinearFilter;
    castleTex.magFilter = THREE.LinearFilter;

    // =========================================================================
    // 1. Background Layer (z = -62): Emerald-Teal Stormy Sky + Cloud Drift
    // =========================================================================
    const bgUniforms = {
      uTex: { value: castleTex },
      uTime: { value: 0 },
    };

    const bgMat = new THREE.ShaderMaterial({
      uniforms: bgUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uTime;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        void main() {
          float skyMask = smoothstep(0.32, 0.64, vUv.y);
          vec2 driftUv = vUv + vec2(uTime * 0.0024 * skyMask, 0.0);
          vec3 baseCol = texture2D(uTex, clamp(driftUv, 0.002, 0.998)).rgb;

          float c = noise(vec2(vUv.x * 4.8 + uTime * 0.024, vUv.y * 3.4));
          baseCol = mix(baseCol, baseCol * (0.86 + c * 0.28), skyMask * 0.48);

          gl_FragColor = vec4(baseCol, 1.0);
        }
      `,
    });

    const bgGeo = new THREE.PlaneGeometry(236, 132);
    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.position.set(0, 1.5, -62);
    scene.add(bgMesh);

    // =========================================================================
    // 2. Midground Layer (z = -14): Exact Castle, Crag & Pine Slope with 3D Relief
    // =========================================================================
    const castleUniforms = {
      uTex: { value: castleTex },
      uTime: { value: 0 },
    };

    const castleMat = new THREE.ShaderMaterial({
      uniforms: castleUniforms,
      transparent: true,
      depthWrite: true,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;

          // 3D relief: central castle spires & rocky crag protrude forward in Z
          float cx = exp(-pow((uv.x - 0.50) * 2.4, 2.0));
          float cy = smoothstep(0.02, 0.35, uv.y) * smoothstep(0.96, 0.45, uv.y);
          pos.z += cx * cy * 4.0;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uTime;
        varying vec2 vUv;

        void main() {
          vec3 tex = texture2D(uTex, vUv).rgb;

          // Separate emerald storm sky from dark stone castle, crag & pine forest
          float luma = dot(tex, vec3(0.299, 0.587, 0.114));
          float warmth = tex.r - tex.g * 0.45 - tex.b * 0.55;

          float skyZone = smoothstep(0.22, 0.52, vUv.y);
          float isSky = smoothstep(0.17, 0.36, luma - warmth * 0.9) * skyZone;

          // Keep central castle spires crisp against the bright backlit storm break
          float spireProtect = exp(-pow((vUv.x - 0.50) * 3.0, 2.0)) * smoothstep(0.94, 0.35, vUv.y);
          float alpha = 1.0 - isSky * (1.0 - spireProtect * 0.88);

          // Softly blend far left/right edges into surrounding mist
          float sideFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
          alpha *= sideFade;

          // Subtle warm candlelight flicker on the illuminated amber castle windows
          float warmMask = smoothstep(0.08, 0.28, tex.r - tex.b) * smoothstep(0.32, 0.68, tex.r);
          float flicker = 1.0 + sin(uTime * 2.8 + vUv.x * 55.0 + vUv.y * 30.0) * 0.09;
          vec3 finalCol = tex + vec3(0.18, 0.11, 0.02) * warmMask * (flicker - 0.91);

          if (alpha < 0.02) discard;
          gl_FragColor = vec4(finalCol, alpha);
        }
      `,
    });

    const castleGeo = new THREE.PlaneGeometry(
      114,
      64,
      isMobile ? 24 : 48,
      isMobile ? 14 : 28
    );
    const castleMesh = new THREE.Mesh(castleGeo, castleMat);
    castleMesh.position.set(0, 1.5, -14);
    scene.add(castleMesh);

    // =========================================================================
    // 3. Volumetric 3D Emerald-Slate Mist Layers (fewer layers on mobile to cut overdraw)
    // =========================================================================
    const mistTex = createMistTexture();
    const mistLayers = [];
    const mistConfigs = isMobile
      ? [
          { x: -8, y: -5.5, z: -20, w: 46, h: 16, op: 0.34, speed: 0.2 },
          { x: 0, y: -6.5, z: -6, w: 50, h: 14, op: 0.34, speed: -0.18 },
          { x: 4, y: -5.4, z: 18, w: 32, h: 11, op: 0.2, speed: 0.16 },
        ]
      : [
          { x: -14, y: -5.5, z: -24, w: 48, h: 17, op: 0.34, speed: 0.22 },
          { x: 14, y: -5.2, z: -20, w: 46, h: 16, op: 0.32, speed: -0.2 },
          { x: 0, y: -6.8, z: -8, w: 54, h: 14, op: 0.38, speed: 0.16 },
          { x: -7, y: -6.0, z: 2, w: 38, h: 12, op: 0.25, speed: -0.24 },
          { x: 8, y: -5.8, z: 12, w: 36, h: 12, op: 0.22, speed: 0.2 },
          { x: -5, y: -5.2, z: 22, w: 30, h: 11, op: 0.17, speed: -0.18 },
          { x: 6, y: -5.0, z: 30, w: 28, h: 11, op: 0.14, speed: 0.15 },
        ];

    mistConfigs.forEach((m, idx) => {
      const mat = new THREE.MeshBasicMaterial({
        map: mistTex,
        transparent: true,
        opacity: m.op,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), mat);
      mesh.position.set(m.x, m.y, m.z);
      mesh.userData = { baseX: m.x, speed: m.speed, phase: idx * 1.4 };
      scene.add(mesh);
      mistLayers.push(mesh);
    });

    // Subtle volumetric storm shafts behind the central spire (desktop only to avoid mobile overdraw)
    const shaftTex = createShaftTexture();
    if (!isMobile) {
      const shaftMat = new THREE.MeshBasicMaterial({
        map: shaftTex,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      [
        { x: -9, y: 12, z: -32, w: 16, h: 38, rot: -0.22 },
        { x: -1, y: 14, z: -34, w: 18, h: 42, rot: -0.15 },
        { x: 7, y: 11, z: -32, w: 14, h: 36, rot: -0.2 },
      ].forEach((s) => {
        const shaft = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), shaftMat);
        shaft.position.set(s.x, s.y, s.z);
        shaft.rotation.z = s.rot;
        scene.add(shaft);
      });
    }

    // =========================================================================
    // 4. Subtle Gliding Birds in the Storm Sky
    // =========================================================================
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x091311, side: THREE.DoubleSide });
    const birds = [];
    [
      { x: 8.5, y: 12.0, z: -22, scale: 1.15, speed: 0.45 },
      { x: 3.2, y: 9.2, z: -25, scale: 0.72, speed: 0.35 },
      { x: -11.0, y: 13.5, z: -26, scale: 0.85, speed: 0.4 },
    ].forEach((b, idx) => {
      const bird = createBirdSilhouette(birdMat);
      bird.position.set(b.x, b.y, b.z);
      bird.scale.setScalar(b.scale);
      bird.userData.baseX = b.x;
      bird.userData.baseY = b.y;
      bird.userData.speed = b.speed;
      bird.userData.phase = idx * 2.1;
      scene.add(bird);
      birds.push(bird);
    });

    // =========================================================================
    // 5. Close 3D Foreground Forest & Bushes (Responsive Desktop & Mobile Framing)
    // =========================================================================
    const midTreeMat = new THREE.MeshBasicMaterial({ color: 0x050d0b });
    const nearTreeMat = new THREE.MeshBasicMaterial({ color: 0x020605 });

    const foregroundFoliage = [];
    const fgConfigs = [
      { x: -15.0, y: -9.5, z: 13, h: 12.5, r: 3.3, mat: midTreeMat },
      { x: 15.4, y: -9.5, z: 14, h: 13.0, r: 3.4, mat: midTreeMat },
      { x: -11.5, y: -9.8, z: 23, h: 11.8, r: 3.4, mat: nearTreeMat },
      { x: 11.8, y: -9.8, z: 24, h: 12.2, r: 3.5, mat: nearTreeMat },
      { x: -9.0, y: -10.0, z: 31, h: 10.6, r: 3.2, mat: nearTreeMat },
      { x: 9.2, y: -10.0, z: 32, h: 10.8, r: 3.3, mat: nearTreeMat },
      // Low dark bushes framing bottom-left & bottom-right corners
      { x: -5.4, y: -10.2, z: 35.0, h: 5.2, r: 2.8, mat: nearTreeMat },
      { x: 5.6, y: -10.2, z: 35.4, h: 5.4, r: 2.9, mat: nearTreeMat },
    ];

    const getSideScale = (asp) => Math.max(0.46, Math.min(1.0, asp / 1.45));

    fgConfigs.forEach((cfg, idx) => {
      const tree = createPineTree(cfg.h, cfg.r, cfg.mat);
      tree.position.set(cfg.x * getSideScale(aspect), cfg.y, cfg.z);
      tree.userData = {
        baseX: cfg.x,
        baseRotZ: (seededRandom(idx) - 0.5) * 0.06,
        phase: idx * 0.9,
      };
      scene.add(tree);
      foregroundFoliage.push(tree);
    });

    // =========================================================================
    // 6. Pointer Parallax + Scroll-Driven Camera Journey
    // =========================================================================
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    const handleMouseMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const scale = getSideScale(aspect);
      foregroundFoliage.forEach((tree) => {
        tree.position.x = tree.userData.baseX * scale;
      });
    };
    window.addEventListener('resize', handleResize);

    let animId = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isVisible) return;
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      bgUniforms.uTime.value = elapsed;
      castleUniforms.uTime.value = elapsed;

      if (!isMobile) {
        pointer.smoothX += (pointer.x - pointer.smoothX) * 0.05;
        pointer.smoothY += (pointer.y - pointer.smoothY) * 0.05;
      }

      const rawP = scrollProgressRef ? scrollProgressRef.current : 0;
      const p = Math.max(0, Math.min(1, rawP));
      // Smooth ease-out so the camera glides rapidly past foreground foliage early,
      // then gently slows and settles after the storytelling text fades out (~0.78)
      const camEase = Math.sin(Math.min(1, p / 0.86) * Math.PI * 0.5);

      const startZ = aspect < 0.9 ? 47 : 42;
      const endZ = aspect < 0.9 ? 15.5 : 11.5;
      const camZ = THREE.MathUtils.lerp(startZ, endZ, camEase);
      const camX = Math.sin(camEase * Math.PI * 0.95) * (aspect < 0.9 ? -0.55 : -1.05) + pointer.smoothX * 0.75;
      const camY =
        1.8 -
        Math.sin(camEase * Math.PI) * 0.95 +
        camEase * 1.25 +
        pointer.smoothY * -0.35 +
        Math.sin(elapsed * 0.45) * 0.06;

      const targetFov = getResponsiveFov(aspect, p);
      if (Math.abs(camera.fov - targetFov) > 0.15) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        pointer.smoothX * 0.45,
        THREE.MathUtils.lerp(1.4, 2.9, camEase) - pointer.smoothY * 0.25,
        -14
      );

      mistLayers.forEach((m) => {
        m.position.x =
          m.userData.baseX +
          Math.sin(elapsed * 0.14 * Math.abs(m.userData.speed) + m.userData.phase) *
            3.8 *
            Math.sign(m.userData.speed);
      });

      foregroundFoliage.forEach((tree) => {
        tree.rotation.z =
          tree.userData.baseRotZ + Math.sin(elapsed * 0.7 + tree.userData.phase) * 0.015;
      });

      birds.forEach((bird) => {
        bird.position.x = bird.userData.baseX + Math.sin(elapsed * bird.userData.speed + bird.userData.phase) * 2.2;
        bird.position.y = bird.userData.baseY + Math.cos(elapsed * 0.8 + bird.userData.phase) * 0.45;
        const flap = Math.sin(elapsed * 5.2 + bird.userData.phase) * 0.35;
        bird.userData.leftWing.rotation.z = 0.2 + flap;
        bird.userData.rightWing.rotation.z = -0.2 - flap;
      });

      renderer.render(scene, camera);
    };

    // Pause WebGL rendering when scrolled past the castle section to keep diary smooth
    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          const nextVisible = entry.isIntersecting;
          if (nextVisible && !isVisible) {
            isVisible = true;
            clock.getDelta();
            animate();
          } else {
            isVisible = nextVisible;
            if (!isVisible) cancelAnimationFrame(animId);
          }
        },
        { threshold: 0.02 }
      );
      observer.observe(container);
    }

    animate();

    return () => {
      cancelAnimationFrame(animId);
      observer?.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      castleTex.dispose();
      mistTex.dispose();
      shaftTex.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return <div ref={containerRef} className="castle-webgl-canvas" aria-hidden="true" />;
}
