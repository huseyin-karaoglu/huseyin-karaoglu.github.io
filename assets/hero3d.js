import * as THREE from "./vendor/three.module.min.js";

const canvas = document.querySelector("#hero-net");
if (canvas) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    canvas.hidden = true;
  }

  if (renderer) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const group = new THREE.Group();
    group.rotation.set(0.18, -0.35, 0);
    scene.add(group);

    const ink = 0xf1eee7;
    const geometry = new THREE.IcosahedronGeometry(1.62, 1);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry, 1),
      new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.34 })
    );
    group.add(edges);

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute("position", geometry.getAttribute("position").clone());
    group.add(new THREE.Points(
      pointsGeometry,
      new THREE.PointsMaterial({ color: ink, size: 0.032, transparent: true, opacity: 0.9, sizeAttenuation: true })
    ));

    const ring = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.TorusGeometry(2.24, 0.004, 3, 96)),
      new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.18 })
    );
    ring.rotation.set(1.06, 0.18, 0);
    group.add(ring);

    const ringTwo = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.TorusGeometry(1.94, 0.003, 3, 72)),
      new THREE.LineBasicMaterial({ color: ink, transparent: true, opacity: 0.12 })
    );
    ringTwo.rotation.set(0.35, 1.2, 0.4);
    group.add(ringTwo);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    canvas.parentElement?.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      target.x = (event.clientX - rect.left) / rect.width - 0.5;
      target.y = (event.clientY - rect.top) / rect.height - 0.5;
    });
    canvas.parentElement?.addEventListener("pointerleave", () => {
      target.x = 0;
      target.y = 0;
    });

    let visible = true;
    let frame = 0;
    const render = () => {
      current.x += (target.x - current.x) * 0.035;
      current.y += (target.y - current.y) * 0.035;
      group.rotation.y += 0.0014;
      group.rotation.x = 0.18 + Math.sin(performance.now() * 0.00022) * 0.08 + current.y * 0.2;
      group.rotation.z = current.x * 0.18;
      renderer.render(scene, camera);
    };

    const tick = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      render();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (reduced) {
        render();
        return;
      }
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const io = "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) start();
        }, { threshold: 0.01 })
      : null;
    if (io) io.observe(canvas);
    else start();

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) start();
    });

    render();
  }
}
