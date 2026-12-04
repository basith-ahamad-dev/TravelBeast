/**
 * Plays on every full page load or refresh (not on in-site navigation, because the layout stays mounted).
 * Timing lives in globals.css (.tb-preloader), so it needs no JavaScript.
 */
export function Preloader({ logoSrc }: { logoSrc: string }) {
  return (
    <div className="tb-preloader" role="status" aria-label="Loading TravelBeast Tourism">
      {/* plain img: must show immediately, and the admin logo may be any URL */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tb-logo" src={logoSrc} alt="" />
      <div className="tb-route" aria-hidden>
        <span className="tb-route-flown">
          <span className="tb-tread" />
        </span>
        <span className="tb-drive">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="tb-van" src="/images/map/van.png" alt="" />
        </span>
      </div>
    </div>
  );
}
