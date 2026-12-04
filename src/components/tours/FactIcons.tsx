/** Tour overview icons, redrawn from the supplied artwork. They take the text colour. */
type Props = React.SVGProps<SVGSVGElement>;

const Icon = ({ children, ...props }: Props) => (
  <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden {...props}>
    {children}
  </svg>
);

export const CalendarClock = (props: Props) => (
  <Icon {...props}>
    <g stroke="currentColor" strokeWidth="32" strokeLinecap="round">
      <path d="M72 32V80M152 32V80M232 32V80M312 32V80M392 32V80" />
    </g>
    <path d="M32 64H416Q432 64 432 80V128H16V80Q16 64 32 64Z" />
    {/* grid with the day dashes cut out, and room left for the clock */}
    <mask id="fact-cal">
      <rect width="512" height="512" fill="#fff" />
      <path stroke="#000" strokeWidth="32" strokeLinecap="round" d="M96 205H111M176 205H191M256 205H271M336 205H351M96 280H111M176 280H191M256 280H271M96 355H111M176 355H191" />
      <circle cx="384" cy="384" r="144" fill="#000" />
    </mask>
    <path mask="url(#fact-cal)" d="M16 160H432V432H32Q16 432 16 416Z" />
    <circle cx="384" cy="384" r="112" />
    <path fill="none" stroke="#fff" strokeWidth="32" strokeLinecap="round" strokeLinejoin="round" d="M384 336V384L416 416" />
  </Icon>
);

export const Van = (props: Props) => (
  <Icon {...props} viewBox="0 100 512 464">
    <path fillRule="evenodd" d="M40 196H340Q358 196 369 212L422 292L482 318Q508 330 508 357V372H446C418 345 382 345 354 372H142C114 345 78 345 50 372H4V232Q4 196 40 196ZM40 220Q28 220 28 232V280Q28 292 40 292H256Q268 292 268 280V232Q268 220 256 220ZM320 220Q308 220 308 232V280Q308 292 320 292H385Q398 292 391 279L356 226Q352 220 345 220Z" />
    <path d="M4 396H35Q28 420 38 444H16Q4 444 4 432ZM157 396H339Q332 420 342 444H154Q164 420 157 396ZM461 396H508V432Q508 444 496 444H458Q468 420 461 396Z" />
    <g fill="none" stroke="currentColor" strokeWidth="28">
      <circle cx="96" cy="416" r="38" />
      <circle cx="400" cy="416" r="38" />
    </g>
  </Icon>
);

export const RouteMap = (props: Props) => (
  <Icon {...props}>
    <mask id="fact-map">
      <rect width="512" height="512" fill="#fff" />
      <g fill="none" stroke="#000" strokeWidth="30">
        <path d="M166 70V512M346 70V512M0 266H18C70 266 80 160 160 163M268 255C265 330 166 335 166 388C166 460 300 420 350 385C420 325 480 310 520 336" />
      </g>
      <path fill="#000" d="M256 0C192 0 142 49 142 111C142 168 190 220 256 278C322 220 370 168 370 111C370 49 320 0 256 0Z" />
    </mask>
    <path mask="url(#fact-map)" d="M0 74L166 134L180 130H332L346 134L512 74V437L346 497H166L0 437Z" />
    <path fillRule="evenodd" d="M256 16C207 16 170 55 170 102C170 150 208 198 256 240C304 198 342 150 342 102C342 55 305 16 256 16ZM256 60a45 45 0 1 1 0 90a45 45 0 1 1 0-90Z" />
    <circle cx="256" cy="105" r="16" />
  </Icon>
);

export const StartFlag = (props: Props) => (
  <Icon {...props}>
    <path d="M118 0H182V409H118ZM212 29H475L409 144L475 259H212ZM72 439H229V482H262V512H38V482H72Z" />
  </Icon>
);

export const FinishFlag = (props: Props) => (
  <Icon {...props}>
    <path d="M93 33a20 20 0 0 1 40 0V487q0 12-12 12h-16q-12 0-12-12Z" />
    <path d="M133 54h41v41h-41zM215 54h41v41h-41zM297 54h41v41h-41zM379 54h25q15 0 15 15v26h-40zM174 95h41v41h-41zM256 95h41v41h-41zM338 95h41v41h-41zM133 136h41v41h-41zM215 136h41v41h-41zM297 136h41v41h-41zM379 136h40v41h-40zM174 177h41v40h-41zM256 177h41v40h-41zM338 177h41v40h-41zM133 217h41v41h-41zM215 217h41v41h-41zM297 217h41v41h-41zM379 217h40v26q0 15-15 15h-25z" />
  </Icon>
);

export const Crescent = (props: Props) => (
  <Icon {...props}>
    <path d="M180 17C192 13 204 25 200 37C192 60 188 84 188 110C188 228 284 324 403 324C429 324 452 320 475 312C487 308 499 320 495 332C461 427 370 495 263 495C127 495 16 385 16 249C16 142 85 51 180 17Z" />
  </Icon>
);

export const DoubleBed = (props: Props) => (
  <Icon {...props}>
    <path d="M96 75H416C445 75 469 99 469 128V192Q469 203 458 203H412Q418 200 416 190L409 163Q401 139 378 139H309C292 139 278 153 278 171V203H235V171C235 153 221 139 203 139H134Q111 139 103 163L96 190Q94 200 100 203H54Q43 203 43 192V128C43 99 67 75 96 75Z" />
    <path d="M53 224H459C488 224 512 248 512 277V352H0V277C0 248 24 224 53 224ZM0 373H512V430a11 11 0 0 1-21 0V395H21V430a11 11 0 0 1-21 0Z" />
  </Icon>
);

export const Dining = (props: Props) => (
  <Icon {...props}>
    <path d="M0 15a15 15 0 0 1 30 0V120H60V15a15 15 0 0 1 30 0V120H120V15a15 15 0 0 1 30 0V165C150 190 130 211 105 211H45C20 211 0 190 0 165ZM45 241H105V482a30 30 0 0 1-60 0Z" />
    <path d="M512 15C512 2 498-4 488 3C425 45 392 100 392 170V316Q392 331 407 331H452V482a30 30 0 0 0 60 0Z" />
    <path d="M180 43C205 34 230 30 256 30C304 30 349 45 386 71Q372 100 366 131C336 105 298 90 256 90Q216 90 180 108ZM180 143C202 128 228 120 256 120C298 120 337 140 362 171V316Q362 326 366 335C341 369 301 391 256 391C203 391 157 361 135 316V235C162 222 180 196 180 165ZM135 369C166 401 209 421 256 421C310 421 357 396 388 356Q396 361 407 361H422V409C380 454 321 482 256 482C212 482 170 470 135 447Z" />
  </Icon>
);
