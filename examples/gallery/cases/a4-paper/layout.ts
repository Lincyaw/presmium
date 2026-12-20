// Each plate has one coordinate system. Move and scale it as a unit so animated paths stay on their marks.
// Positions use the 1080 × 1440 sheet. A4 adds vertical space between plates.
export type Style = 'original' | 'ieee' | 'acm' | 'iclr'
type Placement = readonly [left: number, top: number, scale?: number]

export const plates = {
  flow: [66, 305], method: [66, 781], scoring: [556, 578], results: [556, 826],
  plot: [66, 910], history: [556, 1040], lanes: [66, 1155],
} as const

type Layout = Record<keyof typeof plates, Placement> & {
  sections: readonly [Placement, Placement, Placement, Placement]
}

const layouts: Record<Style, Layout> = {
  original: {
    ...plates, sections: [[66, 595], [66, 693], [556, 740], [556, 1236]],
  },
  ieee: {
    sections: [[556, 205], [556, 313], [556, 866], [66, 1275]],
    flow: [66, 407], method: [66, 704], scoring: [556, 704], results: [556, 962],
    plot: [66, 845], history: [556, 1169], lanes: [66, 1101],
  },
  acm: {
    sections: [[66, 770], [66, 874], [556, 624], [66, 1271]],
    flow: [66, 159], method: [66, 973], scoring: [556, 452], results: [556, 976],
    plot: [556, 724], history: [556, 1187], lanes: [66, 1106],
  },
  iclr: {
    // One text column. The algorithm and tables sit beside their corresponding figures.
    sections: [[138, 362], [138, 682], [138, 882], [138, 1312]],
    flow: [138, 427, 804 / 948], method: [138, 750, 0.85], scoring: [553, 750, 0.85],
    plot: [138, 942, 0.85], results: [553, 942, 0.85],
    lanes: [138, 1152, 0.85], history: [553, 1145, 0.85],
  },
}

export function layoutFor(style: Style, extra: number) {
  const layout = layouts[style]
  const gap = (y: number, fraction: number) => extra * (style === 'original' ? fraction : y / 1440)
  return {
    gap,
    section(index: number) {
      const [x, y] = layout.sections[index]!
      return { x, y: y + gap(y, index === 3 ? 0.82 : 0.47) }
    },
    plate(name: keyof typeof plates, fraction: number) {
      const [x, y, scale = 1] = layout[name]
      const [ox, oy] = plates[name]
      return `translate(${x} ${y + gap(y, fraction)}) scale(${scale}) translate(${-ox} ${-oy})`
    },
  }
}
