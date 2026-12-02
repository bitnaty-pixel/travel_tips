import { useId } from 'react'
import type { TravelStyle } from '../../planner/types'

/**
 * Self-contained travel illustrations (no external images, no licensing concerns).
 * One scene per travel style, drawn in the app palette.
 */
export function TravelScene({
  style,
  className = '',
  title,
}: {
  style: TravelStyle
  className?: string
  title?: string
}) {
  const id = useId().replace(/:/g, '')
  const sky = `sky-${id}`
  const sea = `sea-${id}`
  const glow = `glow-${id}`

  return (
    <svg
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY[style][0]} />
          <stop offset="1" stopColor={SKY[style][1]} />
        </linearGradient>
        <linearGradient id={sea} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f6b5a" />
          <stop offset="1" stopColor="#1f3d31" />
        </linearGradient>
        <radialGradient id={glow} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f3dcae" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f3dcae" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1200" height="600" fill={`url(#${sky})`} />
      <circle cx={SUN[style][0]} cy={SUN[style][1]} r="170" fill={`url(#${glow})`} />
      <circle cx={SUN[style][0]} cy={SUN[style][1]} r="62" fill="#e9c98f" />

      {/* Drifting clouds */}
      <g className="scene-clouds" fill="#fbf8f2" opacity="0.75">
        <ellipse cx="220" cy="120" rx="90" ry="18" />
        <ellipse cx="270" cy="106" rx="50" ry="16" />
        <ellipse cx="940" cy="170" rx="110" ry="16" />
        <ellipse cx="990" cy="157" rx="55" ry="14" />
      </g>

      {style === 'beach' && (
        <g>
          <rect y="330" width="1200" height="270" fill={`url(#${sea})`} />
          <g stroke="#f8f4ec" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round">
            <path d="M120 380h120M420 400h180M760 372h140M980 420h120M260 450h150" />
          </g>
          <path d="M0 470 C 250 430 520 470 760 470 S 1100 440 1200 455 V600 H0Z" fill="#e7dcc7" />
          <path d="M0 520 C 300 490 700 530 1200 505 V600 H0Z" fill="#d6c6a8" />
          <Palm x={930} y={520} scale={1.15} />
          <Palm x={1040} y={540} scale={0.85} flip />
          <Palm x={140} y={545} scale={0.75} />
        </g>
      )}

      {style === 'adventure' && (
        <g>
          <path d="M0 360 L180 210 L300 300 L470 140 L640 320 L790 200 L960 330 L1080 230 L1200 300 V600 H0Z" fill="#5f7a68" />
          <path d="M470 140 L520 190 L495 185 L470 205 L445 182 L420 188Z M790 200 L830 240 L805 236 L785 250 L765 232Z" fill="#f8f4ec" />
          <path d="M0 430 L220 320 L420 410 L640 300 L860 420 L1050 340 L1200 400 V600 H0Z" fill="#2f5444" />
          <path d="M0 500 C 200 460 400 520 620 480 S 1000 470 1200 500 V600 H0Z" fill="#1f3d31" />
          {[[160, 500], [200, 510], [1010, 495], [1060, 505], [1100, 492]].map(([x, y]) => (
            <path key={`${x}`} d={`M${x} ${y} l18 -60 l18 60z`} fill="#142a21" />
          ))}
          <path d="M560 540 q40 -30 80 -10 q40 20 90 -15" stroke="#e9c98f" strokeWidth="3" fill="none" strokeDasharray="6 8" />
          <g stroke="#1f3d31" strokeWidth="3" fill="none" strokeLinecap="round">
            <path d="M700 120 q10 -10 20 0 q10 -10 20 0" />
            <path d="M760 150 q8 -8 16 0 q8 -8 16 0" />
          </g>
        </g>
      )}

      {style === 'luxury' && (
        <g>
          <path d="M0 360 C 150 330 260 350 380 340 S 560 320 640 345 V370 H0Z" fill="#5f7a68" opacity="0.7" />
          <g fill="#f8f4ec" opacity="0.9">
            <rect x="120" y="318" width="46" height="26" rx="2" />
            <rect x="176" y="310" width="34" height="34" rx="2" />
            <rect x="440" y="322" width="40" height="22" rx="2" />
          </g>
          <rect y="360" width="1200" height="240" fill={`url(#${sea})`} />
          <g stroke="#e9c98f" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round">
            <path d="M820 390h80M800 420h130M830 452h70M780 490h150" />
          </g>
          {/* Yacht */}
          <g transform="translate(470 420)">
            <path d="M0 60 L300 60 L270 95 L30 95Z" fill="#f8f4ec" />
            <path d="M60 60 L80 25 L230 25 L250 60Z" fill="#f1eadc" />
            <path d="M110 25 L125 0 L200 0 L210 25Z" fill="#e7dcc7" />
            <g fill="#1f3d31">
              {[95, 125, 155, 185, 215].map((x) => (
                <rect key={x} x={x} y="36" width="18" height="10" rx="2" />
              ))}
            </g>
            <path d="M30 95 L270 95" stroke="#b08d57" strokeWidth="3" />
          </g>
          <path d="M440 520 q200 20 380 0" stroke="#f8f4ec" strokeOpacity="0.3" strokeWidth="3" fill="none" />
        </g>
      )}

      {style === 'culture' && (
        <g>
          <g fill="#5f7a68" opacity="0.55">
            <rect x="60" y="300" width="120" height="200" />
            <rect x="990" y="280" width="140" height="220" />
            <rect x="860" y="330" width="90" height="170" />
          </g>
          <g fill="#2f5444">
            {/* Dome */}
            <rect x="420" y="300" width="220" height="200" />
            <path d="M440 300 a90 90 0 0 1 180 0Z" />
            <rect x="524" y="170" width="12" height="40" />
            <circle cx="530" cy="165" r="9" fill="#b08d57" />
            {/* Tower */}
            <rect x="700" y="200" width="70" height="300" />
            <path d="M700 200 L735 140 L770 200Z" />
            {/* Low buildings */}
            <rect x="220" y="360" width="170" height="140" />
            <rect x="800" y="380" width="120" height="120" />
          </g>
          <g fill="#e9c98f" opacity="0.85">
            {[450, 490, 530, 570, 610].map((x) => (
              <path key={x} d={`M${x - 10} 440 v-30 a10 10 0 0 1 20 0 v30z`} />
            ))}
            {[245, 285, 325, 365].map((x) => (
              <rect key={x} x={x - 8} y="400" width="14" height="20" rx="2" />
            ))}
            <rect x="723" y="250" width="24" height="34" rx="12" />
          </g>
          <path d="M0 500 H1200 V600 H0Z" fill="#1f3d31" />
          <path d="M0 500 H1200" stroke="#b08d57" strokeWidth="3" />
          <g fill="#2f5444">
            {[60, 150, 1080, 1150].map((x) => (
              <g key={x}>
                <rect x={x - 3} y="460" width="6" height="40" />
                <circle cx={x} cy="452" r="22" />
              </g>
            ))}
          </g>
        </g>
      )}

      {style === 'budget' && (
        <g>
          <path d="M0 380 C 200 320 380 360 560 340 S 900 300 1200 350 V600 H0Z" fill="#7d9483" />
          <path d="M0 450 C 260 400 520 460 780 430 S 1060 410 1200 430 V600 H0Z" fill="#2f5444" />
          {/* Viaduct */}
          <path d="M0 450 H1200" stroke="#e7dcc7" strokeWidth="10" />
          <g fill="#e7dcc7">
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M${i * 140 - 20} 455 h140 v90 h-30 a40 40 0 0 0 -80 0 h-30z`} />
            ))}
          </g>
          {/* Train */}
          <g transform="translate(330 400)">
            <rect x="0" y="0" width="150" height="44" rx="10" fill="#1f3d31" />
            <rect x="158" y="0" width="150" height="44" rx="10" fill="#1f3d31" />
            <path d="M316 0 h70 q30 0 40 44 h-110z" fill="#142a21" />
            <g fill="#e9c98f">
              {[14, 50, 86, 172, 208, 244, 330].map((x) => (
                <rect key={x} x={x} y="10" width="26" height="14" rx="3" />
              ))}
            </g>
            <rect x="0" y="32" width="426" height="4" fill="#b08d57" />
          </g>
          <path d="M0 560 C 300 520 700 580 1200 540 V600 H0Z" fill="#1f3d31" />
        </g>
      )}
    </svg>
  )
}

const SKY: Record<TravelStyle, [string, string]> = {
  beach: ['#f6ead4', '#fbf8f2'],
  adventure: ['#e8efe9', '#f8f4ec'],
  luxury: ['#efe1c6', '#f8f1e4'],
  culture: ['#f3e3c8', '#f8f4ec'],
  budget: ['#eaf0ea', '#f8f4ec'],
}

const SUN: Record<TravelStyle, [number, number]> = {
  beach: [880, 220],
  adventure: [300, 150],
  luxury: [980, 300],
  culture: [180, 170],
  budget: [960, 150],
}

function Palm({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} fill="#1f3d31">
      <path d="M-6 0 C -2 -80 10 -150 30 -210 L38 -207 C 20 -150 10 -80 8 0Z" />
      <g transform="translate(34 -210)">
        <path d="M0 0 C -40 -30 -90 -20 -120 10 C -80 -5 -40 -2 0 10Z" />
        <path d="M0 0 C 40 -35 95 -30 120 0 C 80 -12 40 -5 0 10Z" />
        <path d="M0 0 C -20 -50 -10 -80 10 -100 C 5 -70 10 -40 6 4Z" />
        <path d="M0 0 C -50 5 -80 40 -90 80 C -60 45 -30 25 4 8Z" />
        <path d="M0 0 C 50 5 85 35 95 75 C 65 45 35 25 -2 8Z" />
      </g>
    </g>
  )
}
