/**
 * The cast. Everyone at the table is a pear; an imposter is an avocado.
 * Both are drawn on the same 100 x 130 box with the same silhouette weight, so
 * a role screen gives nothing away from across the table.
 */

const PEAR =
  "M50 22C60 22 66 30 67 42C68 56 89 64 89 91C89 113 71 125 50 125C29 125 11 113 11 91C11 64 32 56 33 42C34 30 40 22 50 22Z";
const PEAR_SHADE =
  "M50 22C60 22 66 30 67 42C68 56 89 64 89 91C89 113 71 125 50 125C68 119 76 106 75 91C74 71 60 62 60 45C60 34 57 26 50 22Z";
const AVOCADO =
  "M50 15C64 15 71 28 75 45C79 61 90 72 90 92C90 113 72 125 50 125C28 125 10 113 10 92C10 72 21 61 25 45C29 28 36 15 50 15Z";
const AVOCADO_SHADE =
  "M50 15C64 15 71 28 75 45C79 61 90 72 90 92C90 113 72 125 50 125C69 119 77 107 76 92C75 74 67 63 64 47C61 31 58 20 50 15Z";
const AVOCADO_FLESH =
  "M50 23C60 23 65 33 68 47C72 63 82 74 82 92C82 108 68 117 50 117C32 117 18 108 18 92C18 74 28 63 32 47C35 33 40 23 50 23Z";
const AVOCADO_CORE =
  "M50 32C56 32 59 41 61 51C64 65 74 76 74 91C74 103 64 110 50 110C36 110 26 103 26 91C26 76 36 65 39 51C41 41 44 32 50 32Z";

/** Skin, shade, freckle. Named after real pears. */
const VARIETIES = [
  ["#c6d23c", "#a3b02a", "#7d881c"], // Anjou
  ["#f0c22e", "#d59f17", "#a87609"], // Williams
  ["#c23a35", "#9c2527", "#f0a08a"], // Red Bartlett
  ["#e98a3e", "#c96c22", "#97490f"], // Forelle
  ["#7c9440", "#61762d", "#c7d07c"], // Conference
  ["#d8b27a", "#b88f55", "#8a6430"], // Nashi
] as const;

export type FruitKind = "pear" | "avocado" | "avocado-half";

export function Fruit({
  kind = "pear",
  variety = 0,
  className = "",
}: {
  kind?: FruitKind;
  variety?: number;
  className?: string;
}) {
  const [skin, shade, freckle] = VARIETIES[variety % VARIETIES.length];
  const flipLeaf = Math.floor(variety / VARIETIES.length) % 2 === 1;
  return (
    <svg className={`fruit ${className}`} viewBox="0 0 100 130" aria-hidden="true" focusable="false">
      {kind === "pear" && (
        <>
          <g transform={flipLeaf ? "translate(100 0) scale(-1 1)" : undefined}>
            <path d="M51 26C50 18 52 11 57 5" fill="none" stroke="#6b3a1e" strokeWidth="5" strokeLinecap="round" />
            <path d="M55 15C61 3 75 0 89 6C82 18 68 22 55 15Z" fill="#3f6b2f" />
            <path d="M55 15C66 13 77 11 89 6" fill="none" stroke="#6f9a4a" strokeWidth="1.8" strokeLinecap="round" />
          </g>
          <path d={PEAR} fill={skin} />
          <path d={PEAR_SHADE} fill={shade} />
          <g fill={freckle}>
            <circle cx="34" cy="78" r="1.5" /><circle cx="46" cy="70" r="1.3" /><circle cx="42" cy="93" r="1.6" />
            <circle cx="28" cy="96" r="1.3" /><circle cx="56" cy="84" r="1.4" /><circle cx="52" cy="106" r="1.5" />
            <circle cx="36" cy="110" r="1.2" /><circle cx="62" cy="100" r="1.3" /><circle cx="47" cy="50" r="1.2" />
          </g>
        </>
      )}
      {kind === "avocado" && (
        <>
          <path d="M50 19C50 14 51 11 53 8" fill="none" stroke="#6b3a1e" strokeWidth="6" strokeLinecap="round" />
          <path d={AVOCADO} fill="#5f8a35" />
          <path d={AVOCADO_SHADE} fill="#446a28" />
          <g fill="#88ad50">
            <circle cx="40" cy="40" r="2" /><circle cx="50" cy="52" r="2.2" /><circle cx="36" cy="60" r="2.2" />
            <circle cx="48" cy="72" r="2.4" /><circle cx="30" cy="78" r="2.2" /><circle cx="62" cy="84" r="2.2" />
            <circle cx="42" cy="90" r="2.4" /><circle cx="25" cy="96" r="2.2" /><circle cx="57" cy="102" r="2.4" />
            <circle cx="38" cy="108" r="2.2" /><circle cx="54" cy="34" r="1.8" />
          </g>
        </>
      )}
      {kind === "avocado-half" && (
        <>
          <path d={AVOCADO} fill="#2f5424" />
          <path d={AVOCADO_FLESH} fill="#a9c44a" />
          <path d={AVOCADO_CORE} fill="#eef0a6" />
          <circle cx="50" cy="87" r="18" fill="#9a5228" />
          <path d="M50 69A18 18 0 0 1 50 105C60 99 62 77 50 69Z" fill="#7b3d1b" />
          <path d="M38 85C39 79 42 76 46 75" fill="none" stroke="#c98352" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** An imposter's pear giving up the act. Used once, on the result screen. */
export function Unmasked({ variety }: { variety: number }) {
  return (
    <span className="unmasked">
      <Fruit variety={variety} className="unmasked-pear" />
      <Fruit kind="avocado-half" className="unmasked-avocado" />
    </span>
  );
}
