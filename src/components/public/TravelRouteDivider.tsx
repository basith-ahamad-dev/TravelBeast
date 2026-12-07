/** Static signature along the bottom of inner-page banners: tyre marks following a wavy route. */

// All in screen pixels, so the marks keep their shape at every page width.
const PERIOD = 480; // one full wave
const HEIGHT = 72;
const STEP = 12; // distance between tread blocks

const waveY = (x: number) => 42 + 10 * Math.sin((x / PERIOD) * Math.PI * 2);
const slope = (x: number) => 10 * ((Math.PI * 2) / PERIOD) * Math.cos((x / PERIOD) * Math.PI * 2);

/** The white page edge, running just above the marks. */
const EDGE = `M ${Array.from({ length: 41 }, (_, i) => `${i * STEP} ${(waveY(i * STEP) - 20).toFixed(2)}`).join(" L ")} L ${PERIOD} ${HEIGHT} L 0 ${HEIGHT} Z`;

const MARKS = Array.from({ length: PERIOD / STEP }, (_, i) => {
  const x = i * STEP + STEP / 2;
  const angle = (Math.atan(slope(x)) * 180) / Math.PI;
  return `translate(${x} ${waveY(x).toFixed(2)}) rotate(${angle.toFixed(2)})`;
});

export function TravelRouteDivider({ marks = true }: { marks?: boolean }) {
  return (
    <svg aria-hidden width="100%" height={HEIGHT} className="pointer-events-none absolute inset-x-0 -bottom-px">
      <defs>
        <pattern id="tb-tyre-route" width={PERIOD} height={HEIGHT} patternUnits="userSpaceOnUse">
          <path d={EDGE} fill="#fff" />
          {marks && MARKS.map((transform) => (
            // a pair of slanted blocks: one for each half of the tyre
            <path key={transform} transform={transform} d="M-5 -11h5l5 9H0ZM0 2h5l-5 9h-5Z" fill="#096898" fillOpacity="0.6" />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height={HEIGHT} fill="url(#tb-tyre-route)" />
    </svg>
  );
}
