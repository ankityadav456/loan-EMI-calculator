import { useState } from "react";

export default function DonutChart({ principalPercent, interestPercent }) {
  const [hovered, setHovered] = useState(null);

  const size = 148;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const safePrincipal = Math.max(0, Math.min(100, principalPercent || 0));
  const safeInterest = Math.max(0, Math.min(100, interestPercent || 0));

  const principalDash = (safePrincipal / 100) * circumference;
  const interestDash = (safeInterest / 100) * circumference;

  const centerLabel =
    hovered === "interest"
      ? `${safeInterest.toFixed(1)}%`
      : `${safePrincipal.toFixed(1)}%`;
  const centerSub = hovered === "interest" ? "Interest" : "Principal";

  return (
    <div className="donut-wrap">
      <div className="donut-svg-box">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Principal ${safePrincipal.toFixed(1)} percent, Interest ${safeInterest.toFixed(1)} percent`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255, 255, 255, 0.12)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={hovered === "interest" ? strokeWidth + 3 : strokeWidth}
            strokeDasharray={`${interestDash} ${circumference}`}
            strokeDashoffset={-principalDash}
            strokeLinecap="butt"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="donut-segment"
            onMouseEnter={() => setHovered("interest")}
            onMouseLeave={() => setHovered(null)}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#34d399"
            strokeWidth={hovered === "principal" ? strokeWidth + 3 : strokeWidth}
            strokeDasharray={`${principalDash} ${circumference}`}
            strokeDashoffset={0}
            strokeLinecap="butt"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="donut-segment"
            onMouseEnter={() => setHovered("principal")}
            onMouseLeave={() => setHovered(null)}
          />
        </svg>
        <div className="donut-center">
          <span className="donut-center-value">{centerLabel}</span>
          <span className="donut-center-label">{centerSub}</span>
        </div>
      </div>

      <div className="donut-legend">
        <div
          className={`legend-item ${hovered === "principal" ? "is-active" : ""}`}
          onMouseEnter={() => setHovered("principal")}
          onMouseLeave={() => setHovered(null)}
        >
          <span className="legend-dot dot-principal" />
          <span className="legend-name">Principal</span>
          <span className="legend-pct">{safePrincipal.toFixed(1)}%</span>
        </div>
        <div
          className={`legend-item ${hovered === "interest" ? "is-active" : ""}`}
          onMouseEnter={() => setHovered("interest")}
          onMouseLeave={() => setHovered(null)}
        >
          <span className="legend-dot dot-interest" />
          <span className="legend-name">Interest</span>
          <span className="legend-pct">{safeInterest.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}
