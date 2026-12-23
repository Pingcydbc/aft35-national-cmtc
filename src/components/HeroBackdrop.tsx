"use client";

import { useEffect, useRef } from "react";

interface Firefly {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  warm: boolean;
}

interface VehicleSpec {
  id: "tram" | "songthaew";
  bodySrc: string;
  rearWheelSrc: string;
  frontWheelSrc: string;
  aspectRatio: string;
  rearWheel: { left: string; top: string; width: string };
  frontWheel: { left: string; top: string; width: string };
  tireRadiusRatio: number;
  baseSpeed: number;
  initialProgress: number;
  initialDir: 1 | -1;
  pauseDuration: number;
  bounceAmp: number;
  bounceFreq: number;
  headlightStyle: { left: string; top: string; width: string; height: string };
  taillightStyle: { left: string; top: string; width: string; height: string };
  shadowInsetX: string;
}

const VEHICLES: VehicleSpec[] = [
  {
    id: "tram",
    bodySrc: "/images/vehicle-tram.png",
    rearWheelSrc: "/images/vehicle-tram-wheel-rear.png",
    frontWheelSrc: "/images/vehicle-tram-wheel-front.png",
    aspectRatio: "1075 / 538",
    rearWheel: { left: "26.744%", top: "86.989%", width: "9.116%" },
    frontWheel: { left: "71.628%", top: "87.082%", width: "9.116%" },
    tireRadiusRatio: 60 / 1075,
    baseSpeed: 48,
    initialProgress: 0.68,
    initialDir: -1,
    pauseDuration: 0.9,
    bounceAmp: 0.65,
    bounceFreq: 0.14,
    headlightStyle: { left: "91%", top: "54%", width: "68%", height: "38%" },
    taillightStyle: { left: "-8%", top: "63%", width: "16%", height: "20%" },
    shadowInsetX: "10%",
  },
  {
    id: "songthaew",
    bodySrc: "/images/vehicle-songthaew.png",
    rearWheelSrc: "/images/vehicle-songthaew-wheel-rear.png",
    frontWheelSrc: "/images/vehicle-songthaew-wheel-front.png",
    aspectRatio: "1108 / 464",
    rearWheel: { left: "27.256%", top: "82.112%", width: "11.372%" },
    frontWheel: { left: "83.980%", top: "82.112%", width: "11.372%" },
    tireRadiusRatio: 73 / 1108,
    baseSpeed: 68,
    initialProgress: 0.16,
    initialDir: 1,
    pauseDuration: 0.7,
    bounceAmp: 0.95,
    bounceFreq: 0.19,
    headlightStyle: { left: "92%", top: "48%", width: "74%", height: "42%" },
    taillightStyle: { left: "-9%", top: "55%", width: "16%", height: "22%" },
    shadowInsetX: "7%",
  },
];

interface VehicleDomRefs {
  outer: HTMLDivElement | null;
  chassis: HTMLDivElement | null;
  rearWheel: HTMLImageElement | null;
  frontWheel: HTMLImageElement | null;
  shadow: HTMLDivElement | null;
}

export function HeroBackdrop({
  variant = "full",
  logoUrl,
  competitionsCount,
  venuesCount,
  daysCount = 5,
}: {
  variant?: "full" | "compact";
  logoUrl?: string;
  competitionsCount?: number;
  venuesCount?: number;
  daysCount?: number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const artStageRef = useRef<HTMLDivElement | null>(null);
  const overlayStageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const vehicleRefs = useRef<Record<"tram" | "songthaew", VehicleDomRefs>>({
    tram: { outer: null, chassis: null, rearWheel: null, frontWheel: null, shadow: null },
    songthaew: { outer: null, chassis: null, rearWheel: null, frontWheel: null, shadow: null },
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId = 0;
    let width = 0;
    let height = 0;
    let isPink =
      document.documentElement.getAttribute("data-theme") !== "blue";

    const updateTheme = () => {
      isPink =
        document.documentElement.getAttribute("data-theme") !== "blue";
    };

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const fireflyCount = variant === "full" ? 28 : 14;
    const fireflies: Firefly[] = [];

    const syncStageCover = (cw: number, ch: number) => {
      const coverScale = Math.max(cw / 1344, ch / 756);
      const stageW = 1344 * coverScale;
      const stageH = 756 * coverScale;
      const anchorY = variant === "compact" ? 0.45 : 0.24;
      const topPx = -((stageH - ch) * anchorY);
      const apply = (el: HTMLDivElement | null) => {
        if (!el) return;
        el.style.width = `${stageW.toFixed(2)}px`;
        el.style.height = `${stageH.toFixed(2)}px`;
        el.style.top = `${topPx.toFixed(2)}px`;
        el.style.transform = "none";
      };
      apply(artStageRef.current);
      apply(overlayStageRef.current);
    };

    const resetSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      syncStageCover(width, height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnFirefly = (randomY: boolean): Firefly => ({
      x: Math.random() * (width || 1200),
      y: randomY
        ? Math.random() * (height || 520)
        : (height || 520) + 12 + Math.random() * 40,
      r: 1.3 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -(0.22 + Math.random() * 0.42),
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.024,
      warm: Math.random() < 0.76,
    });

    resetSize();
    const ro = new ResizeObserver(() => resetSize());
    ro.observe(container);

    if (prefersReduced) {
      return () => {
        ro.disconnect();
        observer.disconnect();
      };
    }

    for (let i = 0; i < fireflyCount; i++) {
      fireflies.push(spawnFirefly(true));
    }

    const speedFactor = variant === "compact" ? 0.72 : 1;
    const runtime = VEHICLES.map((spec) => {
      const outerEl = vehicleRefs.current[spec.id].outer;
      const vw = outerEl?.getBoundingClientRect().width || 160;
      const offMargin = vw + 48;
      const minX = -offMargin;
      const maxX = width + 48;
      const initialX = minX + (maxX - minX) * spec.initialProgress;
      return {
        spec,
        x: initialX,
        dir: spec.initialDir,
        pauseLeft: 0,
        wheelDeg: 0,
        odometer: 0,
      };
    });

    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // 1. Update background bokeh fireflies
      ctx.clearRect(0, 0, width, height);

      const accentSecondary = isPink
        ? "244, 114, 182"
        : "56, 189, 248";
      const goldRgb = "253, 224, 71";

      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i];
        f.phase += f.speed;
        f.x += f.vx + Math.sin(f.phase) * 0.22;
        f.y += f.vy;

        if (f.y < -20 || f.x < -20 || f.x > width + 20) {
          fireflies[i] = spawnFirefly(false);
          continue;
        }

        const twinkle = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(f.phase * 1.4));
        const rgb = f.warm ? goldRgb : accentSecondary;
        const glowR = f.r * 4.2;

        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowR);
        grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * twinkle})`);
        grad.addColorStop(0.28, `rgba(${rgb}, ${0.65 * twinkle})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Update Tram & Red Songthaew back-and-forth motion with synced rolling wheels
      for (let i = 0; i < runtime.length; i++) {
        const state = runtime[i];
        const refs = vehicleRefs.current[state.spec.id];
        if (!refs.outer) continue;

        const vw = refs.outer.offsetWidth || 160;
        const minX = -(vw + 56);
        const maxX = width + 56;
        const span = Math.max(1, maxX - minX);

        let speedRatio = 1;
        if (state.pauseLeft > 0) {
          state.pauseLeft = Math.max(0, state.pauseLeft - dt);
          speedRatio = 0;
          if (state.pauseLeft === 0) {
            state.dir = (state.dir === 1 ? -1 : 1) as 1 | -1;
          }
        } else {
          // Smooth easing near outer viewport edges before turning around
          const edgeDist =
            state.dir === 1 ? maxX - state.x : state.x - minX;
          const rampDist = Math.min(140, span * 0.12);
          const rampRatio = Math.min(1, Math.max(0.28, edgeDist / rampDist));
          speedRatio = rampRatio;

          const vx = state.spec.baseSpeed * speedFactor * rampRatio * state.dir;
          const dx = vx * dt;
          state.x += dx;

          const absDx = Math.abs(dx);
          state.odometer += absDx;

          // Zero-slip rolling: angle delta in degrees = (distance / tireRadiusPx) * (180 / PI)
          const tireRadiusPx = Math.max(4, vw * state.spec.tireRadiusRatio);
          state.wheelDeg =
            (state.wheelDeg + (absDx / tireRadiusPx) * (180 / Math.PI)) % 360;

          if (state.dir === 1 && state.x >= maxX) {
            state.x = maxX;
            state.pauseLeft = state.spec.pauseDuration;
          } else if (state.dir === -1 && state.x <= minX) {
            state.x = minX;
            state.pauseLeft = state.spec.pauseDuration;
          }
        }

        // Flip via scaleX(-1) when traveling left; children rotate forward naturally in local coords
        refs.outer.style.transform = `translate3d(${state.x.toFixed(2)}px, 0, 0) scaleX(${state.dir})`;

        // Subtle realistic road suspension bounce & micro pitch
        const bouncePhase = state.odometer * state.spec.bounceFreq;
        const bounceY =
          Math.sin(bouncePhase) * state.spec.bounceAmp * speedRatio;
        const pitchDeg =
          Math.cos(bouncePhase * 0.5) * 0.35 * speedRatio;

        if (refs.chassis) {
          refs.chassis.style.transform = `translate3d(0, ${bounceY.toFixed(2)}px, 0) rotate(${pitchDeg.toFixed(2)}deg)`;
        }

        const wheelTransform = `translate(-50%, -50%) rotate(${state.wheelDeg.toFixed(2)}deg)`;
        if (refs.rearWheel) {
          refs.rearWheel.style.transform = wheelTransform;
        }
        if (refs.frontWheel) {
          refs.frontWheel.style.transform = wheelTransform;
        }

        if (refs.shadow) {
          const shadowScale = 1 - Math.max(0, -bounceY) * 0.015;
          refs.shadow.style.transform = `scaleX(${shadowScale.toFixed(3)})`;
        }
      }

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animId);
      ro.disconnect();
      observer.disconnect();
    };
  }, [variant]);

  const isCompact = variant === "compact";
  const stageClass = `hero-stage-cover${isCompact ? " is-compact" : ""}`;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      {/* Synchronized 16:9 Artwork Stage (locked 1:1 with overlay SVG across every screen size) */}
      <div ref={artStageRef} className={stageClass}>
        <div className="hero-art-layer" />
      </div>

      {/* Balanced Readability Scrim */}
      <div className="hero-art-scrim" />

      {/* Synchronized Overlay Stage: Light Traces + Portal-Locked Emblem */}
      <div ref={overlayStageRef} className={stageClass}>
        <svg
          viewBox="0 0 1344 756"
          className="absolute inset-0 w-full h-full"
        >
          <defs>
            <filter id="beamGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="goldBeam" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
            <radialGradient id="portalInnerAura" cx="50%" cy="50%" r="50%">
              <stop offset="50%" stopColor="#fffbeb" stopOpacity="0.22" />
              <stop offset="75%" stopColor="#fbbf24" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#beamGlow)" style={{ mixBlendMode: "screen" }}>
            {/* Upper-right glowing portal rings */}
            <ellipse
              cx="1006"
              cy="213"
              rx="165"
              ry="76"
              transform="rotate(-18 1006 213)"
              stroke="url(#goldBeam)"
              strokeWidth="2.6"
              className="trace-orbit"
            />
            <ellipse
              cx="1006"
              cy="213"
              rx="154"
              ry="68"
              transform="rotate(26 1006 213)"
              stroke="var(--accent-300)"
              strokeWidth="2"
              className="trace-medium"
            />
            <circle
              cx="1006"
              cy="213"
              r="98"
              stroke="#fff7cc"
              strokeWidth="2.2"
              className="trace-fast"
            />

            {/* Bo Sang Umbrellas orbital light traces */}
            <ellipse
              cx="462"
              cy="556"
              rx="76"
              ry="27"
              transform="rotate(14 462 556)"
              stroke="url(#goldBeam)"
              strokeWidth="2"
              className="trace-fast"
            />
            <ellipse
              cx="656"
              cy="562"
              rx="94"
              ry="33"
              transform="rotate(-22 656 562)"
              stroke="url(#goldBeam)"
              strokeWidth="2.4"
              className="trace-medium"
            />
            <ellipse
              cx="1225"
              cy="118"
              rx="72"
              ry="25"
              transform="rotate(22 1225 118)"
              stroke="url(#goldBeam)"
              strokeWidth="2"
              className="trace-orbit"
            />

            {/* Flowing golden energy ribbons (sky & beneath umbrellas) */}
            <path
              d="M 40 165 Q 260 115 475 4"
              stroke="url(#goldBeam)"
              strokeWidth="2.2"
              className="trace-ribbon"
            />
            <path
              d="M 0 545 C 180 540, 320 695, 510 660 C 640 635, 705 565, 765 510"
              stroke="url(#goldBeam)"
              strokeWidth="2.8"
              className="trace-ribbon"
            />
            <path
              d="M 1160 515 C 1225 495, 1300 475, 1295 435 C 1290 400, 1225 380, 1200 355"
              stroke="url(#goldBeam)"
              strokeWidth="2.4"
              className="trace-medium"
            />

            {/* Wat Phra That Doi Suthep spire & roof light contour */}
            <path
              d="M 730 492 L 748 370 L 806 186 L 864 370 L 884 492"
              stroke="#fde68a"
              strokeWidth="2"
              className="trace-medium"
            />

            {/* Tha Phae Gate brick wall cyber-circuit traces */}
            <path
              d="M 785 605 L 870 605 L 892 586 L 948 586"
              stroke="url(#goldBeam)"
              strokeWidth="2.4"
              className="trace-fast"
            />
            <path
              d="M 795 628 L 898 628 L 918 610 L 948 610"
              stroke="var(--accent-300)"
              strokeWidth="2"
              className="trace-medium"
            />
            <path
              d="M 1122 595 L 1225 595 L 1255 572 L 1328 572"
              stroke="url(#goldBeam)"
              strokeWidth="2.4"
              className="trace-fast"
            />
            <path
              d="M 1122 618 L 1245 618 L 1272 634 L 1335 634"
              stroke="var(--accent-300)"
              strokeWidth="2"
              className="trace-medium"
            />

            {/* Road light streams rushing into Tha Phae Gate */}
            <path
              d="M 690 756 L 965 695 L 1030 665"
              stroke="url(#goldBeam)"
              strokeWidth="2.6"
              className="trace-fast"
            />
            <path
              d="M 780 756 L 985 702 L 1042 668"
              stroke="var(--accent-300)"
              strokeWidth="2.2"
              className="trace-medium"
            />
            <path
              d="M 1055 756 L 1042 708 L 1035 668"
              stroke="url(#goldBeam)"
              strokeWidth="2.4"
              className="trace-fast"
            />

            {/* Vertical light streaks rising behind Tha Phae Gate */}
            <path
              d="M 955 505 L 955 430"
              stroke="#fff7cc"
              strokeWidth="2"
              className="trace-fast"
            />
            <path
              d="M 1020 495 L 1020 395"
              stroke="url(#goldBeam)"
              strokeWidth="2.2"
              className="trace-medium"
            />
            <path
              d="M 1045 510 L 1045 445"
              stroke="var(--accent-300)"
              strokeWidth="2"
              className="trace-fast"
            />
          </g>

          {/* Soft aura & twinkling stars around Portal Emblem (Desktop lg+) */}
          {!isCompact && logoUrl && (
            <g className="hidden lg:block">
              <circle
                cx="1006"
                cy="213"
                r="126"
                fill="url(#portalInnerAura)"
                className="svg-transform-center animate-pulse-glow"
              />
              <g className="svg-transform-center orbit-spin-reverse" style={{ mixBlendMode: "screen" }}>
                {[
                  { x: 910, y: 128, s: 10, d: "0s" },
                  { x: 1102, y: 126, s: 9, d: "-1.6s" },
                  { x: 1104, y: 298, s: 10, d: "-3.1s" },
                  { x: 908, y: 296, s: 8, d: "-4.4s" },
                ].map((st, idx) => (
                  <path
                    key={idx}
                    d={`M ${st.x} ${st.y - st.s} L ${st.x + st.s * 0.24} ${st.y - st.s * 0.24} L ${st.x + st.s} ${st.y} L ${st.x + st.s * 0.24} ${st.y + st.s * 0.24} L ${st.x} ${st.y + st.s} L ${st.x - st.s * 0.24} ${st.y + st.s * 0.24} L ${st.x - st.s} ${st.y} L ${st.x - st.s * 0.24} ${st.y - st.s * 0.24} Z`}
                    fill="#fffbeb"
                    className="svg-transform-center animate-pulse-glow"
                    style={{ animationDelay: st.d, opacity: 0.7 }}
                  />
                ))}
              </g>
            </g>
          )}
        </svg>

        {/* Portal-Locked HTML Logo Image centered dead-on (1006, 213) at diameter 174 inside 1344x756 stage */}
        {!isCompact && logoUrl && (
          <>
            <img
              src={logoUrl}
              alt=""
              draggable={false}
              style={{
                left: "74.8512%",
                top: "28.1746%",
                width: "12.9464%",
                aspectRatio: "1 / 1",
                transform: "translate(-50%, -50%)",
              }}
              className="hidden lg:block absolute rounded-full object-contain drop-shadow-[0_0_18px_rgba(253,224,71,0.45)] pointer-events-none select-none"
            />

            {competitionsCount !== undefined && (
              <div
                style={{
                  left: "83.25%",
                  top: "14.6%",
                  transform: "translate(-50%, -50%)",
                }}
                className="hidden lg:block absolute whitespace-nowrap"
              >
                <div className="animate-float-delay-1 rounded-full bg-gradient-to-r from-white to-[var(--accent-100)] text-[var(--brand-900)] px-3.5 py-1.5 text-xs font-bold shadow-lg ring-1 ring-[var(--accent-300)]">
                  {competitionsCount} รายการแข่งขัน
                </div>
              </div>
            )}

            {venuesCount !== undefined && (
              <div
                style={{
                  left: "65.95%",
                  top: "42%",
                  transform: "translate(-50%, -50%)",
                }}
                className="hidden lg:block absolute whitespace-nowrap"
              >
                <div className="animate-float-delay-2 rounded-full bg-gradient-to-r from-white to-[var(--accent-100)] text-[var(--brand-900)] px-3.5 py-1.5 text-xs font-bold shadow-lg ring-1 ring-[var(--accent-300)]">
                  {venuesCount} สนามแข่งขัน
                </div>
              </div>
            )}

            {competitionsCount !== undefined && (
              <div
                style={{
                  left: "82.25%",
                  top: "42.6%",
                  transform: "translate(-50%, -50%)",
                }}
                className="hidden lg:block absolute whitespace-nowrap"
              >
                <div className="animate-float-delay-3 rounded-full bg-gradient-to-r from-[var(--accent-400)] via-[var(--accent-300)] to-[var(--accent-200)] text-[var(--brand-950)] px-3.5 py-1.5 text-xs font-bold shadow-lg">
                  {daysCount} วันจัดงาน
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Subtle Road Light Sheen for Animated Chiang Mai Vehicles */}
      <div
        className={`hero-road-sheen ${isCompact ? "bottom-[2px]" : "bottom-[58px] md:bottom-[61px]"
          }`}
      />

      {/* Animated Chiang Mai Electric Tram & Red Songthaew */}
      {VEHICLES.map((v) => {
        const isTram = v.id === "tram";
        const laneClass = isCompact
          ? isTram
            ? "bottom-[6px] w-[104px] sm:w-[122px] opacity-85"
            : "bottom-[4px] w-[96px] sm:w-[114px] opacity-90"
          : isTram
            ? "bottom-[68px] md:bottom-[72px] w-[142px] sm:w-[168px] md:w-[192px] opacity-95"
            : "bottom-[62px] md:bottom-[65px] w-[132px] sm:w-[156px] md:w-[178px]";

        return (
          <div
            key={v.id}
            ref={(el) => {
              vehicleRefs.current[v.id].outer = el;
            }}
            style={{
              aspectRatio: v.aspectRatio,
              transform: isTram
                ? "translate3d(62vw, 0, 0) scaleX(-1)"
                : "translate3d(16vw, 0, 0) scaleX(1)",
            }}
            className={`absolute left-0 will-change-transform select-none ${laneClass}`}
          >
            {/* Contact shadow tracking road clearance */}
            <div
              ref={(el) => {
                vehicleRefs.current[v.id].shadow = el;
              }}
              style={{
                left: v.shadowInsetX,
                right: v.shadowInsetX,
                bottom: "-2px",
              }}
              className="absolute h-[7px] rounded-full bg-black/65 blur-[3px]"
            />

            {/* Chassis suspension group (bounce + pitch) */}
            <div
              ref={(el) => {
                vehicleRefs.current[v.id].chassis = el;
              }}
              className="relative w-full h-full will-change-transform origin-center"
            >
              {/* Warm forward headlight cone */}
              <div
                className="hero-headlight-beam"
                style={v.headlightStyle}
              />

              {/* Subtle crimson taillight aura */}
              <div
                className="hero-taillight-glow"
                style={v.taillightStyle}
              />

              {/* Vehicle body illustration */}
              <img
                src={v.bodySrc}
                alt=""
                draggable={false}
                className="hero-vehicle-body relative w-full h-full object-contain block"
              />

              {/* Rear wheel rotating around exact axle center */}
              <img
                ref={(el) => {
                  vehicleRefs.current[v.id].rearWheel = el;
                }}
                src={v.rearWheelSrc}
                alt=""
                draggable={false}
                style={{
                  left: v.rearWheel.left,
                  top: v.rearWheel.top,
                  width: v.rearWheel.width,
                  aspectRatio: "1 / 1",
                  transform: "translate(-50%, -50%) rotate(0deg)",
                }}
                className="absolute pointer-events-none block will-change-transform"
              />

              {/* Front wheel rotating around exact axle center */}
              <img
                ref={(el) => {
                  vehicleRefs.current[v.id].frontWheel = el;
                }}
                src={v.frontWheelSrc}
                alt=""
                draggable={false}
                style={{
                  left: v.frontWheel.left,
                  top: v.frontWheel.top,
                  width: v.frontWheel.width,
                  aspectRatio: "1 / 1",
                  transform: "translate(-50%, -50%) rotate(0deg)",
                }}
                className="absolute pointer-events-none block will-change-transform"
              />
            </div>
          </div>
        );
      })}

      {/* Subtle Floating Bokeh Fireflies */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}