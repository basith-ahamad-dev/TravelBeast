/** Call, email and location icons, redrawn from the supplied artwork. They take the text colour. */
type Props = React.SVGProps<SVGSVGElement>;

const Icon = ({ children, ...props }: Props) => (
  <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden {...props}>
    {children}
  </svg>
);

export const Phone = (props: Props) => (
  <Icon {...props}>
    <path d="M123 32C135 32 143 45 165 80C190 120 200 140 200 150C200 162 178 175 156 196C175 275 240 338 316 356C338 334 350 312 362 312C375 312 410 333 450 358C470 371 480 378 480 389C480 405 390 480 375 480C210 470 42 295 32 137C32 122 108 32 123 32Z" />
    <path d="M272 32C387 32 480 125 480 240H448C448 143 369 64 272 64ZM272 112C343 112 400 169 400 240H368C368 187 325 144 272 144Z" />
  </Icon>
);

export const Mail = (props: Props) => (
  <Icon {...props}>
    <path d="M18 87H497L269 288Q257 298 245 288ZM0 113L157 252L0 403ZM512 113V403L355 255ZM24 425L181 273L232 318Q259 332 289 313L332 276L486 425Z" />
  </Icon>
);

export const MapPin = (props: Props) => (
  <Icon {...props}>
    <path fillRule="evenodd" d="M256 0C179 0 117 62 117 139C117 190 165 275 224 372C238 396 274 396 288 372C347 275 395 190 395 139C395 62 333 0 256 0ZM256 74a56 56 0 1 1 0 112a56 56 0 1 1 0-112Z" />
    <g fill="none" stroke="currentColor" strokeWidth="32">
      <path d="M177 355C130 363 102 377 102 392C102 415 171 436 256 436S410 415 410 392C410 377 382 363 335 355" />
      <path strokeLinecap="round" d="M54 367C28 382 16 398 16 415C16 455 123 495 256 495S496 455 496 415C496 398 484 382 458 367" />
    </g>
  </Icon>
);
