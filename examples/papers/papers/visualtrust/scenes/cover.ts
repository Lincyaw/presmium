import { paperCover } from '@lincyaw/addon-motion/paper/cover'
import { escape } from '@lincyaw/addon-motion/paper/frame'
import { accent, bad, bg, header, circle, ink, palette, path, yellow } from './paper.ts'

// The empty front arch and the caption pointing to the intact rear tire
// encode the very same disagreement as the first three video frames.
function coupe(alt: string) {
  return `<svg viewBox="0 0 464 328" role="img" aria-label="${escape(alt)}"
      fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${path('M20 152V118H56M408 118H444V152M20 251V285H56M408 285H444V251',accent,6)}
    <path d="M68 173L141 158 207 126H276L332 169 390 183Q412 188 413 211V224H382
      A43 43 0 0 0 296 224H175A43 43 0 0 0 89 224H52V192Z"
      fill="${yellow}" stroke="${ink}" stroke-width="6"/>
    <path d="M158 166L211 138H268L303 166Z" fill="${ink}"/>
    ${path('M231 136V165',yellow,5)}
    ${path('M70 189H94M375 191L402 197M187 208H272',ink,5)}
    ${circle(132,224,32,ink)}${circle(132,224,16,bg)}${circle(132,224,8,ink)}
    <circle cx="339" cy="224" r="32" stroke="${accent}" stroke-width="5.5" stroke-dasharray="7 10"/>
    ${circle(339,224,9,accent)}
    <path d="M97 21H276Q289 21 289 34V78Q289 91 276 91H158L132 118V91H97Q84 91 84 78V34Q84 21 97 21Z" fill="${bad}"/>
    ${path('M115 55H172M192 55H220M246 45L266 65M246 65L266 45',bg,6)}
  </svg>`
}

export default paperCover(coupe, header, palette)
