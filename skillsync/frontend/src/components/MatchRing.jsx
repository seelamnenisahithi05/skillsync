import React from "react";

// The signature visual motif of SkillSync: a radial "signal strength"
// ring used everywhere a match score appears (internship cards,
// applicant lists, roadmap headers) for a consistent visual language.
export default function MatchRing({ score = 0, size = 64, strokeWidth = 6 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  let color = "#d9534f"; // red - weak match
  if (score >= 75) color = "#0ea5a5"; // teal - strong match
  else if (score >= 50) color = "#f2b134"; // amber - moderate match

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e4e0d6"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-mono)",
          fontWeight: 700,
          fontSize: size / 3.6,
          color: "var(--text-primary)",
        }}
      >
        {score}
      </div>
    </div>
  );
}
