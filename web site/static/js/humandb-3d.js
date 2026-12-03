/**
 * HumanDB 3D Interactive Talent Network Canvas (Zero-Dependency Web/Canvas 3D)
 * Renders depth-sorted 3D nodes, talent/business links, and mouse-responsive parallax rotation.
 */
(function () {
  const canvas = document.getElementById('humandb-3d-canvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const NODE_COUNT = 38;
  const nodes = [];

  function initNodes() {
    nodes.length = 0;
    for (let i = 0; i < NODE_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 150 + Math.random() * 210;
      nodes.push({
        x: radius * Math.sin(phi) * Math.cos(theta),
        y: radius * Math.sin(phi) * Math.sin(theta) * 0.72,
        z: radius * Math.cos(phi),
        size: 2.2 + Math.random() * 2.8,
        accent: i % 4 === 0,
        drift: Math.random() * Math.PI * 2,
      });
    }
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function project(node, rotY, rotX) {
    // Rotate around Y axis
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = node.x * cosY - node.z * sinY;
    const z1 = node.z * cosY + node.x * sinY;

    // Rotate around X axis
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const y2 = node.y * cosX - z1 * sinX;
    const z2 = z1 * cosX + node.y * sinX;

    const fov = 560;
    const scale = fov / (fov + z2 + 260);
    return {
      sx: width * 0.72 + x1 * scale,
      sy: height * 0.50 + y2 * scale,
      z: z2,
      scale,
      accent: node.accent,
      size: node.size,
    };
  }

  let angleY = 0;
  let rafId = null;

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);

    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;

    if (!prefersReducedMotion) {
      angleY += 0.0024;
    }

    const rotY = angleY + pointer.x * 0.45;
    const rotX = pointer.y * 0.35;

    const projected = nodes.map((n, idx) => {
      if (!prefersReducedMotion) {
        n.drift += 0.01;
      }
      return {
        ...project(
          { ...n, y: n.y + Math.sin(n.drift) * 4 },
          rotY,
          rotX
        ),
        idx,
      };
    });

    // Draw connecting edges between nearby 3D nodes
    for (let i = 0; i < projected.length; i++) {
      const a = projected[i];
      for (let j = i + 1; j < projected.length; j++) {
        const b = projected[j];
        const dx = a.sx - b.sx;
        const dy = a.sy - b.sy;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          const alpha = (1 - dist / 130) * 0.20 * Math.min(a.scale, b.scale);
          ctx.strokeStyle = a.accent || b.accent
            ? `rgba(215, 25, 32, ${alpha.toFixed(3)})`
            : `rgba(17, 24, 39, ${(alpha * 0.7).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }

    // Depth sort back-to-front
    projected.sort((a, b) => b.z - a.z);

    for (const p of projected) {
      const r = Math.max(1.2, p.size * p.scale);
      const alpha = Math.min(0.85, Math.max(0.18, p.scale * 0.72));

      ctx.fillStyle = p.accent
        ? `rgba(215, 25, 32, ${alpha.toFixed(3)})`
        : `rgba(55, 65, 81, ${(alpha * 0.55).toFixed(3)})`;

      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fill();

      if (p.accent) {
        ctx.strokeStyle = `rgba(215, 25, 32, ${(alpha * 0.25).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r + 4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.targetX = nx;
    pointer.targetY = ny;
  }, { passive: true });

  initNodes();
  resize();
  renderFrame();

  window.addEventListener('beforeunload', () => {
    if (rafId) window.cancelAnimationFrame(rafId);
  });
})();
