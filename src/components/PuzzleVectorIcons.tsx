import React from 'react';
import type { ThemeId } from '../types/print';

interface CompassRoseProps {
  cx: number;
  cy: number;
  r: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

/**
 * Pure-vector Compass Rose for the Adventure Map theme (flat fills & crisp strokes only).
 */
export function VectorCompassRose({
  cx,
  cy,
  r,
  primaryColor,
  secondaryColor,
  accentColor,
}: CompassRoseProps) {
  const outerRingR = r * 0.72;
  const innerRingR = r * 0.58;
  const tip = r * 0.7;
  const mid = r * 0.18;
  const diag = r * 0.44;
  const labelOffset = r * 0.92;
  const labelSize = Math.max(6.2, r * 0.28);

  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={outerRingR}
        fill="#FFFDF6"
        stroke={primaryColor}
        strokeWidth={1}
      />
      <circle
        cx={cx}
        cy={cy}
        r={innerRingR}
        fill="none"
        stroke={secondaryColor}
        strokeWidth={0.6}
        strokeDasharray="2 2"
      />

      {/* Secondary diagonal points */}
      <polygon
        points={`${cx - diag},${cy - diag} ${cx - mid * 0.5},${cy - mid} ${cx},${cy} ${cx - mid},${cy - mid * 0.5}`}
        fill={secondaryColor}
      />
      <polygon
        points={`${cx + diag},${cy - diag} ${cx + mid},${cy - mid * 0.5} ${cx},${cy} ${cx + mid * 0.5},${cy - mid}`}
        fill={secondaryColor}
      />
      <polygon
        points={`${cx + diag},${cy + diag} ${cx + mid * 0.5},${cy + mid} ${cx},${cy} ${cx + mid},${cy + mid * 0.5}`}
        fill={secondaryColor}
      />
      <polygon
        points={`${cx - diag},${cy + diag} ${cx - mid},${cy + mid * 0.5} ${cx},${cy} ${cx - mid * 0.5},${cy + mid}`}
        fill={secondaryColor}
      />

      {/* Primary N/E/S/W compass star (two-tone facets) */}
      {/* North pointer (crimson/accent right half, dark left half) */}
      <polygon
        points={`${cx},${cy - tip} ${cx - mid},${cy} ${cx},${cy}`}
        fill={accentColor}
        stroke={primaryColor}
        strokeWidth={0.5}
      />
      <polygon
        points={`${cx},${cy - tip} ${cx + mid},${cy} ${cx},${cy}`}
        fill="#FFFDF6"
        stroke={primaryColor}
        strokeWidth={0.5}
      />
      {/* South pointer */}
      <polygon
        points={`${cx},${cy + tip} ${cx + mid},${cy} ${cx},${cy}`}
        fill={primaryColor}
        stroke={primaryColor}
        strokeWidth={0.5}
      />
      <polygon
        points={`${cx},${cy + tip} ${cx - mid},${cy} ${cx},${cy}`}
        fill="#FFFDF6"
        stroke={primaryColor}
        strokeWidth={0.5}
      />
      {/* East pointer */}
      <polygon
        points={`${cx + tip},${cy} ${cx},${cy - mid} ${cx},${cy}`}
        fill={primaryColor}
        stroke={primaryColor}
        strokeWidth={0.5}
      />
      <polygon
        points={`${cx + tip},${cy} ${cx},${cy + mid} ${cx},${cy}`}
        fill="#FFFDF6"
        stroke={primaryColor}
        strokeWidth={0.5}
      />
      {/* West pointer */}
      <polygon
        points={`${cx - tip},${cy} ${cx},${cy + mid} ${cx},${cy}`}
        fill={primaryColor}
        stroke={primaryColor}
        strokeWidth={0.5}
      />
      <polygon
        points={`${cx - tip},${cy} ${cx},${cy - mid} ${cx},${cy}`}
        fill="#FFFDF6"
        stroke={primaryColor}
        strokeWidth={0.5}
      />

      <circle cx={cx} cy={cy} r={r * 0.1} fill="#FFFDF6" stroke={primaryColor} strokeWidth={0.8} />

      {/* Cardinal letters */}
      <text
        x={cx}
        y={cy - labelOffset + 1}
        fill={accentColor}
        fontFamily='"Times", Georgia, serif'
        fontSize={labelSize}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="central"
      >
        N
      </text>
      <text
        x={cx}
        y={cy + labelOffset}
        fill={primaryColor}
        fontFamily='"Times", Georgia, serif'
        fontSize={labelSize * 0.9}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="central"
      >
        S
      </text>
      <text
        x={cx + labelOffset}
        y={cy}
        fill={primaryColor}
        fontFamily='"Times", Georgia, serif'
        fontSize={labelSize * 0.9}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="central"
      >
        E
      </text>
      <text
        x={cx - labelOffset}
        y={cy}
        fill={primaryColor}
        fontFamily='"Times", Georgia, serif'
        fontSize={labelSize * 0.9}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="central"
      >
        W
      </text>
    </g>
  );
}

interface SpaceEmblemProps {
  cx: number;
  cy: number;
  r: number;
}

/**
 * Pure-vector ringed planet and four-point stars for the Space Explorer theme.
 */
export function VectorSpaceEmblem({ cx, cy, r }: SpaceEmblemProps) {
  const planetR = r * 0.48;
  const star1X = cx - r * 0.85;
  const star1Y = cy - r * 0.45;
  const star1R = r * 0.19;
  const star2X = cx + r * 0.88;
  const star2Y = cy + r * 0.42;
  const star2R = r * 0.14;

  const makeFourStar = (sx: number, sy: number, sr: number) =>
    `${sx},${sy - sr} ${sx + sr * 0.3},${sy - sr * 0.3} ${sx + sr},${sy} ${sx + sr * 0.3},${sy + sr * 0.3} ${sx},${sy + sr} ${sx - sr * 0.3},${sy + sr * 0.3} ${sx - sr},${sy} ${sx - sr * 0.3},${sy - sr * 0.3}`;

  return (
    <g>
      {/* Back orbital ring arc */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={r * 0.92}
        ry={r * 0.28}
        transform={`rotate(-18 ${cx} ${cy})`}
        fill="none"
        stroke="#3B5B9A"
        strokeWidth={1.3}
      />
      {/* Planet body */}
      <circle
        cx={cx}
        cy={cy}
        r={planetR}
        fill="#E89B2D"
        stroke="#1B2A4A"
        strokeWidth={1.1}
      />
      {/* Subtle planet band */}
      <path
        d={`M ${(cx - planetR * 0.88).toFixed(2)} ${(cy - planetR * 0.18).toFixed(2)} Q ${cx.toFixed(2)} ${(cy + planetR * 0.16).toFixed(2)} ${(cx + planetR * 0.88).toFixed(2)} ${(cy - planetR * 0.18).toFixed(2)}`}
        fill="none"
        stroke="#F7D288"
        strokeWidth={Math.max(1.2, r * 0.08)}
        strokeLinecap="round"
      />
      {/* Front ring highlight */}
      <path
        d={`M ${(cx - r * 0.86).toFixed(2)} ${(cy + r * 0.27).toFixed(2)} Q ${cx.toFixed(2)} ${(cy + r * 0.44).toFixed(2)} ${(cx + r * 0.86).toFixed(2)} ${(cy - r * 0.27).toFixed(2)}`}
        fill="none"
        stroke="#1B2A4A"
        strokeWidth={1.35}
        strokeLinecap="round"
      />
      {/* Crisp four-point vector stars */}
      <polygon points={makeFourStar(star1X, star1Y, star1R)} fill="#1B2A4A" />
      <polygon points={makeFourStar(star2X, star2Y, star2R)} fill="#E05A3F" />
      <circle cx={cx + r * 0.62} cy={cy - r * 0.62} r={r * 0.06} fill="#3B5B9A" />
    </g>
  );
}

interface CuteAnimalFaceProps {
  variant: number;
  cx: number;
  cy: number;
  size: number;
}

/**
 * Pure-vector smiling animal companions for the Cute Animals theme.
 * Variants: 0 = Bunny, 1 = Bear, 2 = Fox, 3 = Cat.
 */
export function CuteAnimalFace({ variant, cx, cy, size }: CuteAnimalFaceProps) {
  const v = ((variant % 4) + 4) % 4;
  const r = size * 0.44;
  const ink = '#2D3748';
  const strokeW = Math.max(0.85, size * 0.045);

  if (v === 0) {
    // Bunny
    return (
      <g>
        <ellipse
          cx={cx - r * 0.42}
          cy={cy - r * 1.05}
          rx={r * 0.26}
          ry={r * 0.62}
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={strokeW}
        />
        <ellipse
          cx={cx - r * 0.42}
          cy={cy - r * 1.02}
          rx={r * 0.12}
          ry={r * 0.4}
          fill="#F7B2A3"
        />
        <ellipse
          cx={cx + r * 0.42}
          cy={cy - r * 1.05}
          rx={r * 0.26}
          ry={r * 0.62}
          fill="#FFFFFF"
          stroke={ink}
          strokeWidth={strokeW}
        />
        <ellipse
          cx={cx + r * 0.42}
          cy={cy - r * 1.02}
          rx={r * 0.12}
          ry={r * 0.4}
          fill="#F7B2A3"
        />
        <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke={ink} strokeWidth={strokeW} />
        <circle cx={cx - r * 0.34} cy={cy - r * 0.12} r={r * 0.11} fill={ink} />
        <circle cx={cx + r * 0.34} cy={cy - r * 0.12} r={r * 0.11} fill={ink} />
        <circle cx={cx - r * 0.56} cy={cy + r * 0.15} r={r * 0.15} fill="#FAD0C4" />
        <circle cx={cx + r * 0.56} cy={cy + r * 0.15} r={r * 0.15} fill="#FAD0C4" />
        <polygon
          points={`${cx - r * 0.14},${cy + r * 0.04} ${cx + r * 0.14},${cy + r * 0.04} ${cx},${cy + r * 0.2}`}
          fill="#E06D53"
        />
        <path
          d={`M ${cx - r * 0.22} ${cy + r * 0.32} Q ${cx} ${cy + r * 0.48} ${cx + r * 0.22} ${cy + r * 0.32}`}
          fill="none"
          stroke={ink}
          strokeWidth={strokeW * 0.85}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (v === 1) {
    // Bear
    return (
      <g>
        <circle
          cx={cx - r * 0.72}
          cy={cy - r * 0.7}
          r={r * 0.36}
          fill="#C98A5B"
          stroke={ink}
          strokeWidth={strokeW}
        />
        <circle cx={cx - r * 0.72} cy={cy - r * 0.7} r={r * 0.18} fill="#F2D3B3" />
        <circle
          cx={cx + r * 0.72}
          cy={cy - r * 0.7}
          r={r * 0.36}
          fill="#C98A5B"
          stroke={ink}
          strokeWidth={strokeW}
        />
        <circle cx={cx + r * 0.72} cy={cy - r * 0.7} r={r * 0.18} fill="#F2D3B3" />
        <circle cx={cx} cy={cy} r={r} fill="#C98A5B" stroke={ink} strokeWidth={strokeW} />
        <ellipse cx={cx} cy={cy + r * 0.24} rx={r * 0.44} ry={r * 0.34} fill="#F5DFC6" />
        <circle cx={cx - r * 0.36} cy={cy - r * 0.16} r={r * 0.11} fill={ink} />
        <circle cx={cx + r * 0.36} cy={cy - r * 0.16} r={r * 0.11} fill={ink} />
        <ellipse cx={cx} cy={cy + r * 0.12} rx={r * 0.16} ry={r * 0.11} fill={ink} />
        <path
          d={`M ${cx - r * 0.2} ${cy + r * 0.34} Q ${cx} ${cy + r * 0.48} ${cx + r * 0.2} ${cy + r * 0.34}`}
          fill="none"
          stroke={ink}
          strokeWidth={strokeW * 0.85}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (v === 2) {
    // Fox
    return (
      <g>
        <polygon
          points={`${cx - r * 0.88},${cy - r * 0.22} ${cx - r * 0.72},${cy - r * 1.05} ${cx - r * 0.18},${cy - r * 0.72}`}
          fill="#E57A3C"
          stroke={ink}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
        <polygon
          points={`${cx + r * 0.88},${cy - r * 0.22} ${cx + r * 0.72},${cy - r * 1.05} ${cx + r * 0.18},${cy - r * 0.72}`}
          fill="#E57A3C"
          stroke={ink}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
        <ellipse cx={cx} cy={cy} rx={r * 1.02} ry={r * 0.88} fill="#E57A3C" stroke={ink} strokeWidth={strokeW} />
        <path
          d={`M ${cx - r * 0.92} ${cy + r * 0.14} Q ${cx - r * 0.35} ${cy - r * 0.05} ${cx} ${cy + r * 0.78} Q ${cx + r * 0.35} ${cy - r * 0.05} ${cx + r * 0.92} ${cy + r * 0.14} Q ${cx + r * 0.62} ${cy + r * 0.84} ${cx} ${cy + r * 0.86} Q ${cx - r * 0.62} ${cy + r * 0.84} ${cx - r * 0.92} ${cy + r * 0.14} Z`}
          fill="#FFF8EE"
        />
        <circle cx={cx - r * 0.36} cy={cy - r * 0.14} r={r * 0.11} fill={ink} />
        <circle cx={cx + r * 0.36} cy={cy - r * 0.14} r={r * 0.11} fill={ink} />
        <circle cx={cx} cy={cy + r * 0.28} r={r * 0.13} fill={ink} />
      </g>
    );
  }

  // Cat
  return (
    <g>
      <polygon
        points={`${cx - r * 0.86},${cy - r * 0.24} ${cx - r * 0.76},${cy - r * 1.02} ${cx - r * 0.2},${cy - r * 0.78}`}
        fill="#8BB8E8"
        stroke={ink}
        strokeWidth={strokeW}
        strokeLinejoin="round"
      />
      <polygon
        points={`${cx + r * 0.86},${cy - r * 0.24} ${cx + r * 0.76},${cy - r * 1.02} ${cx + r * 0.2},${cy - r * 0.78}`}
        fill="#8BB8E8"
        stroke={ink}
        strokeWidth={strokeW}
        strokeLinejoin="round"
      />
      <circle cx={cx} cy={cy} r={r} fill="#A7CCF0" stroke={ink} strokeWidth={strokeW} />
      <circle cx={cx - r * 0.34} cy={cy - r * 0.12} r={r * 0.11} fill={ink} />
      <circle cx={cx + r * 0.34} cy={cy - r * 0.12} r={r * 0.11} fill={ink} />
      <polygon
        points={`${cx - r * 0.13},${cy + r * 0.06} ${cx + r * 0.13},${cy + r * 0.06} ${cx},${cy + r * 0.2}`}
        fill="#E06D53"
      />
      <line x1={cx - r * 1.08} y1={cy + r * 0.08} x2={cx - r * 0.62} y2={cy + r * 0.12} stroke={ink} strokeWidth={strokeW * 0.7} />
      <line x1={cx - r * 1.05} y1={cy + r * 0.26} x2={cx - r * 0.62} y2={cy + r * 0.24} stroke={ink} strokeWidth={strokeW * 0.7} />
      <line x1={cx + r * 0.62} y1={cy + r * 0.12} x2={cx + r * 1.08} y2={cy + r * 0.08} stroke={ink} strokeWidth={strokeW * 0.7} />
      <line x1={cx + r * 0.62} y1={cy + r * 0.24} x2={cx + r * 1.05} y2={cy + r * 0.26} stroke={ink} strokeWidth={strokeW * 0.7} />
      <path
        d={`M ${cx - r * 0.2} ${cy + r * 0.34} Q ${cx} ${cy + r * 0.48} ${cx + r * 0.2} ${cy + r * 0.34}`}
        fill="none"
        stroke={ink}
        strokeWidth={strokeW * 0.85}
        strokeLinecap="round"
      />
    </g>
  );
}

/**
 * Pure-vector matching goal treat for Cute Animals mazes.
 * Variants: 0 = Carrot, 1 = Golden Star, 2 = Acorn, 3 = Fish.
 */
function CuteGoalIcon({ variant, cx, cy, size }: CuteAnimalFaceProps) {
  const v = ((variant % 4) + 4) % 4;
  const r = size * 0.44;
  const ink = '#2D3748';
  const strokeW = Math.max(0.85, size * 0.045);

  if (v === 0) {
    // Carrot
    return (
      <g>
        <path
          d={`M ${cx} ${cy - r * 0.62} L ${cx - r * 0.35} ${cy - r * 1.05} M ${cx} ${cy - r * 0.62} L ${cx} ${cy - r * 1.12} M ${cx} ${cy - r * 0.62} L ${cx + r * 0.35} ${cy - r * 1.05}`}
          fill="none"
          stroke="#2A9D8F"
          strokeWidth={strokeW * 1.4}
          strokeLinecap="round"
        />
        <polygon
          points={`${cx - r * 0.56},${cy - r * 0.58} ${cx + r * 0.56},${cy - r * 0.58} ${cx},${cy + r * 0.96}`}
          fill="#EC7D3A"
          stroke={ink}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
        <line x1={cx - r * 0.26} y1={cy - r * 0.18} x2={cx + r * 0.14} y2={cy - r * 0.18} stroke={ink} strokeWidth={strokeW * 0.7} strokeLinecap="round" />
        <line x1={cx - r * 0.12} y1={cy + r * 0.18} x2={cx + r * 0.18} y2={cy + r * 0.18} stroke={ink} strokeWidth={strokeW * 0.7} strokeLinecap="round" />
      </g>
    );
  }

  if (v === 1) {
    // Golden 5-point Star
    const pts: string[] = [];
    for (let i = 0; i < 10; i += 1) {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.02 : r * 0.46;
      pts.push(`${(cx + Math.cos(angle) * rad).toFixed(2)},${(cy + Math.sin(angle) * rad).toFixed(2)}`);
    }
    return (
      <polygon
        points={pts.join(' ')}
        fill="#F2B84B"
        stroke={ink}
        strokeWidth={strokeW}
        strokeLinejoin="round"
      />
    );
  }

  if (v === 2) {
    // Acorn
    return (
      <g>
        <line
          x1={cx}
          y1={cy - r * 1.02}
          x2={cx + r * 0.12}
          y2={cy - r * 0.62}
          stroke={ink}
          strokeWidth={strokeW * 1.2}
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r * 0.68} ${cy - r * 0.15} C ${cx - r * 0.68} ${cy + r * 0.56} ${cx - r * 0.24} ${cy + r * 0.92} ${cx} ${cy + r * 0.98} C ${cx + r * 0.24} ${cy + r * 0.92} ${cx + r * 0.68} ${cy + r * 0.56} ${cx + r * 0.68} ${cy - r * 0.15} Z`}
          fill="#D99B52"
          stroke={ink}
          strokeWidth={strokeW}
        />
        <path
          d={`M ${cx - r * 0.82} ${cy - r * 0.14} C ${cx - r * 0.82} ${cy - r * 0.72} ${cx + r * 0.82} ${cy - r * 0.72} ${cx + r * 0.82} ${cy - r * 0.14} Z`}
          fill="#8A5A32"
          stroke={ink}
          strokeWidth={strokeW}
        />
      </g>
    );
  }

  // Fish
  return (
    <g>
      <polygon
        points={`${cx + r * 0.52},${cy} ${cx + r * 1.05},${cy - r * 0.48} ${cx + r * 1.05},${cy + r * 0.48}`}
        fill="#4A89C7"
        stroke={ink}
        strokeWidth={strokeW}
        strokeLinejoin="round"
      />
      <ellipse cx={cx - r * 0.12} cy={cy} rx={r * 0.78} ry={r * 0.5} fill="#6CA9E4" stroke={ink} strokeWidth={strokeW} />
      <circle cx={cx - r * 0.48} cy={cy - r * 0.1} r={r * 0.11} fill={ink} />
    </g>
  );
}

interface MazeMarkerProps {
  themeId: ThemeId;
  role: 'start' | 'finish';
  cx: number;
  cy: number;
  size: number;
  slotIndex: number;
  showLabel: boolean;
}

/**
 * Playful vector Start / Finish markers adapted to each print theme.
 */
export function MazeMarker({
  themeId,
  role,
  cx,
  cy,
  size,
  slotIndex,
  showLabel,
}: MazeMarkerProps) {
  const iconSize = Math.max(14, Math.min(26, size));
  const labelY = cy + iconSize * 0.68 + 5;
  const labelFontSize = Math.max(5.8, Math.min(7.5, iconSize * 0.3));

  if (themeId === 'cute-animals') {
    return (
      <g>
        {role === 'start' ? (
          <CuteAnimalFace variant={slotIndex} cx={cx} cy={cy} size={iconSize} />
        ) : (
          <CuteGoalIcon variant={slotIndex} cx={cx} cy={cy} size={iconSize} />
        )}
        {showLabel ? (
          <text
            x={cx}
            y={labelY}
            fill="#475569"
            fontFamily='"Helvetica", Arial, sans-serif'
            fontSize={labelFontSize}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {role === 'start' ? 'START' : 'GOAL'}
          </text>
        ) : null}
      </g>
    );
  }

  if (themeId === 'adventure-map') {
    const r = iconSize * 0.44;
    if (role === 'start') {
      // Explorer badge with directional arrow
      return (
        <g>
          <circle cx={cx} cy={cy} r={r} fill="#7A5630" stroke="#442D17" strokeWidth={1} />
          <polygon
            points={`${cx - r * 0.36},${cy - r * 0.36} ${cx + r * 0.46},${cy} ${cx - r * 0.36},${cy + r * 0.36}`}
            fill="#FAF4E4"
          />
          {showLabel ? (
            <text
              x={cx}
              y={labelY}
              fill="#5C3D1E"
              fontFamily='"Times", Georgia, serif'
              fontSize={labelFontSize}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              START
            </text>
          ) : null}
        </g>
      );
    }

    // Treasure X / Star mark
    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="#FFF8E7"
          stroke="#9E2A2B"
          strokeWidth={1.1}
          strokeDasharray="2.5 1.8"
        />
        <line
          x1={cx - r * 0.46}
          y1={cy - r * 0.46}
          x2={cx + r * 0.46}
          y2={cy + r * 0.46}
          stroke="#9E2A2B"
          strokeWidth={Math.max(1.8, iconSize * 0.11)}
          strokeLinecap="round"
        />
        <line
          x1={cx + r * 0.46}
          y1={cy - r * 0.46}
          x2={cx - r * 0.46}
          y2={cy + r * 0.46}
          stroke="#9E2A2B"
          strokeWidth={Math.max(1.8, iconSize * 0.11)}
          strokeLinecap="round"
        />
        {showLabel ? (
          <text
            x={cx}
            y={labelY}
            fill="#9E2A2B"
            fontFamily='"Times", Georgia, serif'
            fontSize={labelFontSize}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            FINISH
          </text>
        ) : null}
      </g>
    );
  }

  if (themeId === 'space-explorer') {
    const r = iconSize * 0.48;
    const strokeW = Math.max(0.85, iconSize * 0.045);

    if (role === 'start') {
      // Pure-vector Rocket Ship pointing right toward maze entry
      return (
        <g>
          {/* Exhaust flame */}
          <polygon
            points={`${cx - r * 0.52},${cy - r * 0.22} ${cx - r * 1.05},${cy} ${cx - r * 0.52},${cy + r * 0.22}`}
            fill="#E89B2D"
          />
          {/* Top & bottom fins */}
          <polygon
            points={`${cx - r * 0.52},${cy - r * 0.34} ${cx - r * 0.72},${cy - r * 0.76} ${cx - r * 0.05},${cy - r * 0.38}`}
            fill="#E05A3F"
            stroke="#1B2A4A"
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          <polygon
            points={`${cx - r * 0.52},${cy + r * 0.34} ${cx - r * 0.72},${cy + r * 0.76} ${cx - r * 0.05},${cy + r * 0.38}`}
            fill="#E05A3F"
            stroke="#1B2A4A"
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          {/* Rocket body */}
          <path
            d={`M ${(cx - r * 0.55).toFixed(2)} ${(cy - r * 0.38).toFixed(2)} L ${(cx + r * 0.25).toFixed(2)} ${(cy - r * 0.38).toFixed(2)} Q ${(cx + r * 0.78).toFixed(2)} ${(cy - r * 0.24).toFixed(2)} ${(cx + r * 0.96).toFixed(2)} ${cy.toFixed(2)} Q ${(cx + r * 0.78).toFixed(2)} ${(cy + r * 0.24).toFixed(2)} ${(cx + r * 0.25).toFixed(2)} ${(cy + r * 0.38).toFixed(2)} L ${(cx - r * 0.55).toFixed(2)} ${(cy + r * 0.38).toFixed(2)} Z`}
            fill="#FFFFFF"
            stroke="#1B2A4A"
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          {/* Nose cone tip */}
          <path
            d={`M ${(cx + r * 0.38).toFixed(2)} ${(cy - r * 0.34).toFixed(2)} Q ${(cx + r * 0.78).toFixed(2)} ${(cy - r * 0.22).toFixed(2)} ${(cx + r * 0.96).toFixed(2)} ${cy.toFixed(2)} Q ${(cx + r * 0.78).toFixed(2)} ${(cy + r * 0.22).toFixed(2)} ${(cx + r * 0.38).toFixed(2)} ${(cy + r * 0.34).toFixed(2)} Z`}
            fill="#E05A3F"
            stroke="#1B2A4A"
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          {/* Porthole window */}
          <circle
            cx={cx - r * 0.04}
            cy={cy}
            r={r * 0.22}
            fill="#7DA7D9"
            stroke="#1B2A4A"
            strokeWidth={strokeW}
          />
          {showLabel ? (
            <text
              x={cx}
              y={labelY}
              fill="#1B2A4A"
              fontFamily='"Helvetica", Arial, sans-serif'
              fontSize={labelFontSize}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              START
            </text>
          ) : null}
        </g>
      );
    }

    // Ringed Planet Finish marker
    return (
      <g>
        <VectorSpaceEmblem cx={cx} cy={cy} r={r * 1.15} />
        {showLabel ? (
          <text
            x={cx}
            y={labelY}
            fill="#1B2A4A"
            fontFamily='"Helvetica", Arial, sans-serif'
            fontSize={labelFontSize}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            FINISH
          </text>
        ) : null}
      </g>
    );
  }

  // Ink Saver (crisp monochrome vector arrow & star flag)
  const r = iconSize * 0.44;
  if (role === 'start') {
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#111111" strokeWidth={1.25} />
        <polygon
          points={`${cx - r * 0.34},${cy - r * 0.38} ${cx + r * 0.48},${cy} ${cx - r * 0.34},${cy + r * 0.38}`}
          fill="#111111"
        />
        {showLabel ? (
          <text
            x={cx}
            y={labelY}
            fill="#111111"
            fontFamily='"Helvetica", Arial, sans-serif'
            fontSize={labelFontSize}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            START
          </text>
        ) : null}
      </g>
    );
  }

  // Crisp monochrome 5-point finish star
  const starPts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r * 1.05 : r * 0.45;
    starPts.push(`${(cx + Math.cos(angle) * rad).toFixed(2)},${(cy + Math.sin(angle) * rad).toFixed(2)}`);
  }

  return (
    <g>
      <polygon
        points={starPts.join(' ')}
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
      <circle cx={cx} cy={cy} r={r * 0.22} fill="#111111" />
      {showLabel ? (
        <text
          x={cx}
          y={labelY}
          fill="#111111"
          fontFamily='"Helvetica", Arial, sans-serif'
          fontSize={labelFontSize}
          fontWeight={700}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          FINISH
        </text>
      ) : null}
    </g>
  );
}
