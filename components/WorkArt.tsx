const ALBUMS = 178;
const YEARS = 17;

const rim = Array.from({ length: ALBUMS }, (_, i) => {
  const angle = (i / ALBUMS) * Math.PI * 2;
  const at = (r: number) => `${(200 + Math.cos(angle) * r).toFixed(1)} ${(200 + Math.sin(angle) * r).toFixed(1)}`;
  return `M${at(176)}L${at(197)}`;
}).join('');

/** One groove per yearly review, one mark on the rim per album. */
export const RecordArt = () => (
  <svg
    role="img"
    aria-label={`A record with ${YEARS} grooves, one per year, and ${ALBUMS} marks around the rim, one per album`}
    viewBox="0 0 400 400"
    className="art-record"
  >
    <path d={rim} stroke="#18083E" strokeWidth="2.6" fill="none" />
    {Array.from({ length: YEARS }, (_, i) => (
      <circle key={i} cx="200" cy="200" r={48 + i * 7} stroke="#18083E" strokeWidth="3" fill="none" />
    ))}
    <circle cx="200" cy="200" r="36" fill="#E8381B" />
    <circle cx="200" cy="200" r="6" fill="#FFB21A" />
  </svg>
);

export const CircArt = () => (
  <svg role="img" aria-label="Money moving in a loop between five local businesses" viewBox="0 0 400 220">
    <ellipse cx="200" cy="110" rx="176" ry="86" fill="none" stroke="#F7A8C4" strokeWidth="14" />
    <circle cx="200" cy="24" r="22" fill="#FFB21A" />
    <circle cx="361" cy="75" r="16" fill="#FFFFFF" />
    <circle cx="300" cy="181" r="30" fill="#E8381B" />
    <circle cx="100" cy="181" r="18" fill="#FFFFFF" />
    <circle cx="41" cy="73" r="26" fill="#FFB21A" />
  </svg>
);

export const ClozeArt = () => (
  <svg role="img" aria-label="A four-part story that forks into two possible endings" viewBox="0 0 400 170">
    <path
      d="M20 85H230C290 85 290 30 350 30M230 85C290 85 290 140 350 140"
      fill="none"
      stroke="#18083E"
      strokeWidth="8"
    />
    {[24, 92, 160, 228].map(x => <circle key={x} cx={x} cy="85" r="15" fill="#18083E" />)}
    <circle cx="358" cy="30" r="24" fill="#0B6B45" />
    <rect x="334" y="116" width="48" height="48" fill="#E8381B" />
  </svg>
);

export const BlogArt = () => (
  <svg aria-hidden viewBox="0 0 400 300" className="art-blog">
    <path d="M10 20L300 12 304 58 14 62Z" fill="#F7A8C4" />
    <path d="M60 84L390 78 386 122 64 130Z" fill="#FFB21A" />
    <path d="M10 150L236 144 240 190 12 194Z" fill="#FFFFFF" />
    <path d="M264 146L388 142 390 186 262 190Z" fill="#E8381B" />
    <path d="M40 216L340 208 336 254 44 262Z" fill="#F7A8C4" />
  </svg>
);
