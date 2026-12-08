// The pig, drawn the way it is on the desktop: a handful of square pixels.
// p = pink, d = deep pink, k = ink, w = eye glint.
const FACE = [
  ".dd......dd.",
  ".dpp....ppd.",
  ".pppppppppp.",
  "pppppppppppp",
  "ppkwppppkwpp",
  "ppkkppppkkpp",
  "pppddddddppp",
  "pppdkddkdppp",
  "pppddddddppp",
  "pppppppppppp",
];

const COLORS = { p: "#F29BB0", d: "#C9667F", k: "#14202B", w: "#FFFFFF" };

export default function Pig({ size = 72, className }) {
  return (
    <svg
      viewBox="0 0 12 10"
      width={size}
      height={(size * 10) / 12}
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {FACE.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={COLORS[c]} />
        )
      )}
    </svg>
  );
}
