import { useEffect, useRef, useState } from "react";

/* ─── COUNT-UP HOOK ─── */
function useCountUp(target, duration = 1000) {
  const [display, setDisplay] = useState("0,00");
  const frameRef = useRef(null);

  useEffect(() => {
    const numeric = parseFloat(String(target).replace(",", ".")) || 0;
    const start = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current  = eased * numeric;

      setDisplay(
        current.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      );

      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
      else setDisplay(numeric.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return display;
}

/* ─── 3D TILT HOOK ─── */
function useTilt(strength = 8) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMove = (e) => {
      const rect   = el.getBoundingClientRect();
      const x      = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
      const y      = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
      el.style.transform = `perspective(600px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) translateY(-4px) scale(1.012)`;
    };
    const handleLeave = () => {
      el.style.transform = "";
      el.style.transition = "transform 0.45s cubic-bezier(0.34,1.56,0.64,1)";
      setTimeout(() => { if (el) el.style.transition = ""; }, 450);
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);
    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [strength]);

  return ref;
}

/* ─── CARD ─── */
export default function Card({
  title, value, icon, iconClass, change, changeType,
  colorClass, isMoney = true, hero = false,
}) {
  const numericRaw = String(value).replace(/[^\d.,]/g, "").replace(",", ".");
  const counted    = useCountUp(numericRaw, hero ? 1400 : 1000);
  const tiltRef    = useTilt(hero ? 6 : 9);

  const [colorReady, setColorReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setColorReady(true), 350);
    return () => clearTimeout(t);
  }, []);

  const displayValue = isMoney
    ? `R$ ${counted}`
    : String(Math.round(parseFloat(numericRaw) || 0));

  const valueClass = `card-value${colorReady && colorClass ? ` ${colorClass}` : ""}`;

  return (
    <div ref={tiltRef} className={`card${hero ? " card-saldo" : ""}`}>
      <div className="card-header">
        <span className="card-label">{title}</span>
        <div className={`card-icon ${iconClass}`}>{icon}</div>
      </div>

      <div className={valueClass}>{displayValue}</div>

      {change && (
        <div className="card-change">
          <span className={`badge ${changeType}`}>{changeType === "up" ? "↑" : "↓"} {change}</span>
          <span>vs mês anterior</span>
        </div>
      )}

      {/* Glow extra no hero */}
      {hero && (
        <div style={{
          position: "absolute", bottom: 0, right: 0,
          width: 80, height: 80,
          background: "radial-gradient(circle, rgba(56,189,248,0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
      )}
    </div>
  );
}