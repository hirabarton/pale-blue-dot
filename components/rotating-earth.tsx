"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";
import landData from "@/data/land-110m.json";

type LngLat = [number, number];
type Rotation = [number, number];

const TAU = Math.PI * 2;
const LAND = landData as unknown as GeoJSON.FeatureCollection;

// Sample a grid of points over the land polygons once, then project them every
// frame. This is what gives the globe its stippled surface.
function buildDots(): LngLat[] {
  const dots: LngLat[] = [];
  const step = 1.2;

  for (const feature of LAND.features) {
    const shape = feature as any;
    const [[minLng, minLat], [maxLng, maxLat]] = d3.geoBounds(shape);

    for (let lng = minLng; lng <= maxLng; lng += step) {
      for (let lat = minLat; lat <= maxLat; lat += step) {
        if (d3.geoContains(shape, [lng, lat])) dots.push([lng, lat]);
      }
    }
  }

  return dots;
}

export default function RotatingEarth() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const dots = buildDots();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const projection = d3.geoOrthographic().clipAngle(90).precision(0.4);
    const geoPath = d3.geoPath(projection).context(context);
    const graticule = d3.geoGraticule10();
    const landFeatures = LAND.features as any[];

    let size = 0;
    let baseRadius = 0;
    let rotation: Rotation = [0, 0];
    let autoRotate = !reduceMotion;
    let dragging = false;
    let pointerId = -1;
    let startX = 0;
    let startY = 0;
    let startRotation: Rotation = [0, 0];
    let resumeTimer = 0;
    let frame = 0;
    let last = 0;

    const render = () => {
      if (!size) return;

      const cx = size / 2;
      const cy = size / 2;
      const radius = projection.scale();

      context.clearRect(0, 0, size, size);

      // Soft halo behind the globe.
      const halo = context.createRadialGradient(cx, cy, radius * 0.9, cx, cy, radius * 1.22);
      halo.addColorStop(0, "rgba(150, 190, 255, 0.10)");
      halo.addColorStop(1, "rgba(150, 190, 255, 0)");
      context.fillStyle = halo;
      context.beginPath();
      context.arc(cx, cy, radius * 1.22, 0, TAU);
      context.fill();

      // Ocean.
      context.beginPath();
      context.arc(cx, cy, radius, 0, TAU);
      context.fillStyle = "#060a11";
      context.fill();

      // Graticule.
      context.beginPath();
      geoPath(graticule);
      context.strokeStyle = "rgba(176, 208, 255, 0.10)";
      context.lineWidth = Math.max(0.6, radius / 320);
      context.stroke();

      // Coastlines.
      context.beginPath();
      for (const feature of landFeatures) geoPath(feature);
      context.strokeStyle = "rgba(176, 208, 255, 0.22)";
      context.lineWidth = Math.max(0.7, radius / 280);
      context.stroke();

      // Stipple. Skip points on the far hemisphere so dots never bleed through.
      const center: LngLat = [-rotation[0], -rotation[1]];
      const horizon = Math.PI / 2;
      const dotRadius = Math.max(0.8, radius / 150);

      context.beginPath();
      for (const dot of dots) {
        if (d3.geoDistance(center, dot) > horizon) continue;
        const projected = projection(dot);
        if (!projected) continue;
        context.moveTo(projected[0] + dotRadius, projected[1]);
        context.arc(projected[0], projected[1], dotRadius, 0, TAU);
      }
      context.fillStyle = "rgba(206, 227, 255, 0.9)";
      context.fill();

      // Rim.
      context.beginPath();
      context.arc(cx, cy, radius, 0, TAU);
      context.strokeStyle = "rgba(206, 227, 255, 0.45)";
      context.lineWidth = Math.max(0.8, radius / 220);
      context.stroke();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = Math.max(180, Math.min(wrapper.clientWidth, 720));
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      baseRadius = size * 0.42;
      projection.scale(baseRadius).translate([size / 2, size / 2]).rotate(rotation);
      render();
    };

    const tick = (now: number) => {
      if (!last) last = now;
      const delta = Math.min(64, now - last);
      last = now;

      if (autoRotate && !dragging) {
        rotation[0] = (rotation[0] + (delta / 1000) * 5) % 360;
        projection.rotate(rotation);
        render();
      }

      frame = window.requestAnimationFrame(tick);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging = true;
      autoRotate = false;
      window.clearTimeout(resumeTimer);
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startRotation = [rotation[0], rotation[1]];
      canvas.setPointerCapture(pointerId);
      canvas.style.cursor = "grabbing";
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || event.pointerId !== pointerId) return;

      const dx = event.clientX - startX;
      const dy = event.clientY - startY;

      rotation = [
        startRotation[0] + dx * 0.35,
        Math.max(-90, Math.min(90, startRotation[1] - dy * 0.35)),
      ];
      projection.rotate(rotation);
      render();
    };

    const endDrag = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;

      dragging = false;
      canvas.style.cursor = "grab";
      if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
      pointerId = -1;

      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        autoRotate = true;
      }, 2200);
    };

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.92 : 1.08;
      const next = Math.max(baseRadius * 0.65, Math.min(baseRadius * 1.6, projection.scale() * factor));
      projection.scale(next);
      render();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    resize();

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    frame = window.requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(resumeTimer);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div className="globe" ref={wrapperRef}>
      <canvas
        ref={canvasRef}
        className="globe__canvas"
        role="img"
        aria-label="Rotating dot-matrix globe. Drag to rotate and scroll to zoom."
      />
      <p className="globe__hint">Drag to rotate · Scroll to zoom</p>
    </div>
  );
}
