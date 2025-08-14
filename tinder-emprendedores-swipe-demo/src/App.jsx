import React, { useState } from "react";
import { useSprings, animated, to as interpolate } from "@react-spring/web";
import { useDrag } from "@use-gesture/react";

const cards = [
  {
    name: "Lucía, 29",
    city: "Valencia",
    bio: "Cofundadora en fintech. Busco CTO con foco en pagos y KYC.",
    tags: ["Fintech", "B2B", "Pagos"],
    img: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=1200&auto=format&fit=crop",
  },
  {
    name: "Carlos, 35",
    city: "Madrid",
    bio: "Marketing digital y growth hacking. Busco socio técnico.",
    tags: ["Marketing", "Growth"],
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1200&auto=format&fit=crop",
  },
];

const to = (i) => ({ x: 0, y: i * -4, scale: 1, rot: 0, delay: i * 100 });
const from = (i) => ({ rot: 0, scale: 1.2, y: -1000 });
const trans = (r, s) =>
  `perspective(1500px) rotateX(0deg) rotateY(${r / 10}deg) rotateZ(${r}deg) scale(${s})`;

export default function App() {
  const [gone] = useState(() => new Set());
  const [springs, api] = useSprings(cards.length, (i) => ({ ...to(i), from: from(i) }));

  const bind = useDrag(({ args: [index], down, movement: [mx], direction: [xDir], velocity }) => {
    const trigger = Math.abs(mx) > 120 || velocity > 0.2; // umbral de swipe
    const dir = xDir < 0 ? -1 : 1;

    // Snap back si no supera umbral
    if (!down && !trigger) {
      api.start((i) => {
        if (i !== index) return;
        return {
          x: 0,
          rot: 0,
          scale: 1,
          delay: undefined,
          config: { tension: 700, friction: 22, mass: 0.9 }, // rebote natural
        };
      });
      return;
    }

    // Si supera el umbral, expulsar
    if (!down && trigger) gone.add(index);

    api.start((i) => {
      if (index !== i) return;
      const isGone = gone.has(index);
      const x = isGone ? (200 + window.innerWidth) * dir : down ? mx : 0;
      const rot = mx / 100 + (isGone ? dir * 10 * velocity : 0);
      const scale = down && !isGone ? 1.05 : 1; // leve zoom al arrastrar
      return { x, rot, scale, delay: undefined, config: { friction: 50, tension: 500 } };
    });

    // Recargar stack al finalizar
    if (!down && gone.size === cards.length) {
      setTimeout(() => {
        gone.clear();
        api.start((i) => to(i));
      }, 600);
    }
  });

  const frameStyle = {
    position: "relative",
    width: 375,
    height: 812,
    background: "#fff",
    borderRadius: 32,
    overflow: "hidden",
    boxShadow: "0 25px 50px -12px rgba(0,0,0,.25)",
  };

  const centerWrap = {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f8fafc",
  };

  const cardShell = {
    background: "#fff",
    borderRadius: 20,
    width: 343,
    height: 500,
    boxShadow: "0 20px 25px -5px rgba(0,0,0,.1), 0 8px 10px -6px rgba(0,0,0,.1)",
    overflow: "hidden",
    position: "relative",
  };

  const buttonRow = {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 32,
    display: "flex",
    justifyContent: "center",
    gap: 32,
  };

  const btn = {
    height: 64,
    width: 64,
    borderRadius: 9999,
    background: "#fff",
    border: "1px solid #e5e7eb",
    display: "grid",
    placeContent: "center",
    transition: "transform .15s ease",
    cursor: "pointer",
  };

  return (
    <div style={centerWrap}>
      <div style={frameStyle}>
        {springs.map(({ x, y, rot, scale }, i) => (
          <animated.div
            key={i}
            style={{ x, y }}
            className="card-container"
          >
            <animated.div
              {...bind(i)}
              style={{ transform: interpolate([rot, scale], trans) }}
            >
              <div style={cardShell}>
                <img
                  src={cards[i].img}
                  alt="profile"
                  style={{ width: "100%", height: 300, objectFit: "cover" }}
                />
                {/* Overlays de feedback */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                  }}
                >
                  {/* LIKE tint */}
                  <animated.div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(16, 185, 129, .2)",
                      opacity: x.to((v) => Math.max(0, Math.min(1, v / 140))),
                    }}
                  />
                  {/* NOPE tint */}
                  <animated.div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(239, 68, 68, .2)",
                      opacity: x.to((v) => Math.max(0, Math.min(1, -v / 140))),
                    }}
                  />
                  {/* LIKE label */}
                  <animated.div
                    style={{
                      position: "absolute",
                      top: 16,
                      left: 16,
                      fontWeight: 800,
                      letterSpacing: "0.2em",
                      padding: "6px 10px",
                      borderRadius: 8,
                      border: "4px solid #10b981",
                      color: "#059669",
                      background: "rgba(255,255,255,.85)",
                      opacity: x.to((v) => (v > 40 ? Math.min(1, v / 140) : 0)),
                      transform: x.to(
                        (v) =>
                          `translateZ(0) rotate(-12deg) scale(${1 + Math.min(Math.max(v, 0), 160) / 600})`
                      ),
                    }}
                  >
                    LIKE
                  </animated.div>
                  {/* NOPE label */}
                  <animated.div
                    style={{
                      position: "absolute",
                      top: 16,
                      right: 16,
                      fontWeight: 800,
                      letterSpacing: "0.2em",
                      padding: "6px 10px",
                      borderRadius: 8,
                      border: "4px solid #ef4444",
                      color: "#dc2626",
                      background: "rgba(255,255,255,.85)",
                      opacity: x.to((v) => (v < -40 ? Math.min(1, -v / 140) : 0)),
                      transform: x.to(
                        (v) =>
                          `translateZ(0) rotate(12deg) scale(${1 + Math.min(Math.max(-v, 0), 160) / 600})`
                      ),
                    }}
                  >
                    NOPE
                  </animated.div>
                </div>

                <div style={{ padding: 16 }}>
                  <h3 style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.1, margin: 0 }}>
                    {cards[i].name}
                  </h3>
                  <div style={{ color: "#64748b", marginTop: 2 }}>{cards[i].city}</div>
                  <p style={{ marginTop: 8, fontSize: 14, lineHeight: "20px", color: "#334155" }}>
                    {cards[i].bio}
                  </p>
                  <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {cards[i].tags.map((t) => (
                      <span key={t} className="badge">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </animated.div>
          </animated.div>
        ))}

        <div style={buttonRow}>
          <button
            onClick={() => api.start((i) => ({ x: -window.innerWidth, rot: -10, scale: 1 }))}
            style={btn}
            aria-label="Nope"
          >
            <span style={{ color: "#ef4444", fontWeight: 700 }}>NOPE</span>
          </button>
          <button
            onClick={() => api.start((i) => ({ x: window.innerWidth, rot: 10, scale: 1 }))}
            style={btn}
            aria-label="Like"
          >
            <span style={{ color: "#10b981", fontWeight: 700 }}>LIKE</span>
          </button>
        </div>
      </div>
    </div>
  );
}
