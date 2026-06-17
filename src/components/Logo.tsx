import React from "react";

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = "", size = 44 }: LogoProps) {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full select-none"
      >
        {/* Outer green border circular badge */}
        <circle cx="100" cy="100" r="96" fill="#FFFFFF" stroke="#689F38" strokeWidth="3" />
        <circle cx="100" cy="100" r="91" fill="none" stroke="#689F38" strokeWidth="1" />

        {/* Hidden Top Arc for "HOMOEOPATHY" curved text */}
        <path
          id="top-text-path"
          d="M 28 100 A 72 72 0 1 1 172 100"
          fill="none"
          stroke="none"
        />

        {/* Hidden Bottom Arc for "CLINIC & STORE" curved text */}
        {/* A path going clockwise along the bottom (right to left) to keep the text upright */}
        <path
          id="bottom-text-path"
          d="M 172 100 A 72 72 0 0 1 28 100"
          fill="none"
          stroke="none"
        />

        {/* Top Text: HOMOEOPATHY */}
        <text className="font-serif font-bold tracking-wider">
          <textPath
            href="#top-text-path"
            startOffset="50%"
            textAnchor="middle"
            fill="#2196F3"
            style={{
              fontSize: "19px",
              fontWeight: 800,
              fontFamily: "Georgia, serif",
              letterSpacing: "0.08em"
            }}
          >
            HOMOEOPATHY
          </textPath>
        </text>

        {/* Bottom Text: CLINIC & STORE */}
        <text className="font-serif font-bold tracking-wider">
          <textPath
            href="#bottom-text-path"
            startOffset="50%"
            textAnchor="middle"
            fill="#F44336"
            style={{
              fontSize: "16px",
              fontWeight: 800,
              fontFamily: "Georgia, serif",
              letterSpacing: "0.06em"
            }}
          >
            CLINIC & STORE
          </textPath>
        </text>

        {/* Small dot separators */}
        <circle cx="28" cy="100" r="2.5" fill="#4CAF50" />
        <circle cx="172" cy="100" r="2.5" fill="#4CAF50" />

        {/* Center Symmetrical Leaf Mandala/Flower */}
        <g id="leaf-mandala">
          {/* Inner small circles */}
          <circle cx="100" cy="100" r="8" fill="#FFFFFF" stroke="#8BC34A" strokeWidth="1.5" />
          
          {/* Outer Layer of Leaves (12 leaves, rotated dynamically) */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
            <g key={`outer-leaf-${angle}`} transform={`rotate(${angle} 100 100)`}>
              {/* Pointed Leaf Path */}
              <path
                d="M 100 100 C 105 80, 115 65, 100 44 C 85 65, 95 80, 100 100 Z"
                fill="#AED581"
                stroke="#689F38"
                strokeWidth="0.75"
                opacity="0.95"
              />
              {/* Inner stem line */}
              <path
                d="M 100 100 Q 100 70, 100 48"
                stroke="#558B2F"
                strokeWidth="0.75"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Inner Layer of smaller/darker leaves (8 leaves, nested and offset) */}
          {[15, 60, 105, 150, 195, 240, 285, 330].map((angle) => (
            <g key={`inner-leaf-${angle}`} transform={`rotate(${angle} 100 100)`}>
              <path
                d="M 100 100 C 103 86, 109 76, 100 60 C 91 76, 97 86, 100 100 Z"
                fill="#8BC34A"
                stroke="#558B2F"
                strokeWidth="0.5"
                opacity="0.9"
              />
            </g>
          ))}

          {/* Core center micro-dot */}
          <circle cx="100" cy="100" r="3" fill="#558B2F" />
        </g>
      </svg>
    </div>
  );
}
