/**
 * The cast. Everyone is a person drawn on the same 100 x 130 box. The imposter
 * is the one in the joke-shop disguise, and it only ever goes on where the
 * table is meant to see it: the front page and the result screen.
 */

type Hair = "crop" | "bob" | "bun" | "curls" | "bald" | "long" | "scarf" | "quiff" | "bunches" | "beanie" | "fringe" | "waves";

/** Hair, hair colour, skin, skin shade, jumper, jumper shade. One per seat, up to twelve. */
const LOOKS: readonly (readonly [Hair, string, string, string, string, string])[] = [
  ["crop", "#2b1a18", "#c98350", "#a9683a", "#c6d23c", "#a3b02a"],
  ["bob", "#b8411f", "#f8d5b4", "#e0ae86", "#2f7f79", "#22625d"],
  ["curls", "#1f1416", "#80492b", "#64351d", "#f0c22e", "#d09c17"],
  ["bun", "#4a2a1c", "#e8b07c", "#c98e59", "#d8472f", "#b13420"],
  ["quiff", "#e0b04a", "#f6cda8", "#dba47a", "#3d57a6", "#2d4282"],
  ["scarf", "#2f7f79", "#dba26c", "#bb814c", "#ffe8ed", "#eebdca"],
  ["bald", "#1f1416", "#6b3b24", "#512a18", "#e98a3e", "#c66c22"],
  ["long", "#1f1416", "#f1c79a", "#d4a170", "#7d4aa0", "#61367f"],
  ["beanie", "#3d57a6", "#f8d5b4", "#e0ae86", "#5e7a34", "#495f27"],
  ["bunches", "#2b1a18", "#98593a", "#784226", "#ffe8ed", "#eebdca"],
  ["fringe", "#8f8790", "#f3c9a5", "#d6a07a", "#c6d23c", "#a3b02a"],
  ["waves", "#7a3b1f", "#b87445", "#955a31", "#3d57a6", "#2d4282"],
];

/** Drawn behind the head and shoulders. */
function HairBack({ hair, color }: { hair: Hair; color: string }) {
  switch (hair) {
    case "bob": return <path d="M50 14C24 14 17 34 17 56C17 70 16 80 20 88H80C84 80 83 70 83 56C83 34 76 14 50 14Z" fill={color} />;
    case "long": return <path d="M50 14C24 14 18 34 18 56C18 82 13 98 10 112H90C87 98 82 82 82 56C82 34 76 14 50 14Z" fill={color} />;
    case "waves": return <path d="M50 13C28 12 17 26 18 42C9 50 15 62 12 70C6 80 13 92 20 98H80C87 92 94 80 88 70C85 62 91 50 82 42C83 26 72 12 50 13Z" fill={color} />;
    case "curls": return <g fill={color}><circle cx="50" cy="28" r="22" /><circle cx="30" cy="35" r="18" /><circle cx="70" cy="35" r="18" /><circle cx="21" cy="52" r="13" /><circle cx="79" cy="52" r="13" /></g>;
    case "bun": return <circle cx="50" cy="12" r="12" fill={color} />;
    case "bunches": return <g fill={color}><circle cx="15" cy="48" r="14" /><circle cx="85" cy="48" r="14" /></g>;
    case "scarf": return <path d="M50 14C24 14 16 36 17 58C18 82 12 96 12 112H88C88 96 82 82 83 58C84 36 76 14 50 14Z" fill={color} />;
    default: return null;
  }
}

/** Drawn over the forehead. */
function HairFront({ hair, color }: { hair: Hair; color: string }) {
  switch (hair) {
    case "bald": return null;
    case "curls": return <path d="M25 50C22 26 36 20 50 20C64 20 78 26 75 50C71 44 68 39 61 40C55 35 45 35 39 40C32 39 29 44 25 50Z" fill={color} />;
    case "crop": return <path d="M23 54C19 24 34 15 50 15C66 15 81 24 77 54C74 51 73 44 71 38C58 40 42 40 29 38C27 44 26 51 23 54Z" fill={color} />;
    case "quiff": return <path d="M24 50C20 32 22 20 34 17C44 6 74 6 79 22C81 32 78 44 76 50C74 45 73 40 70 36C56 38 40 36 31 34C28 39 26 44 24 50Z" fill={color} />;
    case "beanie": return <g><path d="M22 40C20 20 34 10 50 10C66 10 80 20 78 40Z" fill={color} /><rect x="19" y="33" width="62" height="12" rx="6" fill="#f0c22e" /></g>;
    case "scarf": return <path d="M50 14C28 14 18 34 21 60C24 44 32 34 50 34C68 34 76 44 79 60C82 34 72 14 50 14Z" fill={color} />;
    case "fringe": return <path d="M22 58C17 26 33 15 50 15C67 15 83 26 78 58C75 54 74 48 74 43H26C26 48 25 54 22 58Z" fill={color} />;
    case "bob": case "long": return <path d="M22 58C18 28 34 17 50 17C66 17 82 28 78 58C75 46 68 38 56 31C46 40 34 42 27 44C24 48 23 53 22 58Z" fill={color} />;
    default: return <path d="M23 52C20 26 34 17 50 17C66 17 80 26 77 52C73 42 64 35 50 32C36 35 27 42 23 52Z" fill={color} />;
  }
}

/** Glasses, eyebrows, nose and moustache, all one piece, straight out of a joke shop. */
function Disguise() {
  return (
    <g className="disguise">
      <g fill="none" stroke="#160a12" strokeWidth="5">
        <path d="M24 53L18 50M76 53L82 50" strokeLinecap="round" />
        <circle cx="37" cy="56" r="12" fill="#fff" fillOpacity=".55" />
        <circle cx="63" cy="56" r="12" fill="#fff" fillOpacity=".55" />
      </g>
      <circle cx="39" cy="57" r="3.6" fill="#160a12" /><circle cx="65" cy="57" r="3.6" fill="#160a12" />
      <path d="M24 41C29 33 41 33 47 40C40 39 32 40 24 41ZM76 41C71 33 59 33 53 40C60 39 68 40 76 41Z" fill="#160a12" stroke="#160a12" strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 71C40 69 28 72 24 85C33 83 44 86 50 80C56 86 67 83 76 85C72 72 60 69 50 71Z" fill="#160a12" />
      <path d="M46 53C46 60 39 62 39 69C39 76 61 76 61 69C61 62 54 60 54 53Z" fill="#f08a78" />
      <path d="M54 55C54 61 61 62 61 69C61 74 53 75 49 74C56 71 55 62 54 55Z" fill="#cf6353" />
    </g>
  );
}

export function Person({ look = 0, disguised = false, jumper, className = "" }: {
  look?: number;
  disguised?: boolean;
  /** Overrides the jumper colour, for the matching crowd on the front page. */
  jumper?: readonly [string, string];
  className?: string;
}) {
  const [hair, hairColor, skin, skinShade, ownTop, ownTopShade] = LOOKS[look % LOOKS.length];
  const [top, topShade] = jumper ?? [ownTop, ownTopShade];
  return (
    <svg className={`person ${className}`} viewBox="0 0 100 130" aria-hidden="true" focusable="false">
      <HairBack hair={hair} color={hairColor} />
      <path d="M3 130C3 106 20 97 38 95H62C80 97 97 106 97 130Z" fill={top} />
      <path d="M62 95C80 97 97 106 97 130H79C79 112 73 101 62 95Z" fill={topShade} />
      {hair !== "scarf" && <><circle cx="23" cy="58" r="7" fill={skinShade} /><circle cx="77" cy="58" r="7" fill={skinShade} /></>}
      <path d="M39 78H61V95C61 107 39 107 39 95Z" fill={skinShade} />
      <path d="M50 20C68 20 77 33 77 52C77 74 65 89 50 89C35 89 23 74 23 52C23 33 32 20 50 20Z" fill={skin} />
      <HairFront hair={hair} color={hairColor} />
      {hair === "scarf" && <path d="M22 66C26 84 38 91 50 91C62 91 74 84 78 66C84 88 74 108 50 108C26 108 16 88 22 66Z" fill={hairColor} />}
      {disguised ? <Disguise /> : (
        <>
          <circle cx="39" cy="57" r="3.6" fill="#160a12" /><circle cx="61" cy="57" r="3.6" fill="#160a12" />
          <path d="M50 59C49 63 47 66 48 67C49 68 51 68 52 67" fill="none" stroke={skinShade} strokeWidth="3" strokeLinecap="round" />
          <path d="M43 76C47 79 53 79 57 76" fill="none" stroke="#160a12" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** An imposter caught in the act. Used once, on the result screen. */
export function Unmasked({ look }: { look: number }) {
  return (
    <span className="unmasked">
      <Person look={look} className="unmasked-before" />
      <Person look={look} disguised className="unmasked-after" />
    </span>
  );
}
