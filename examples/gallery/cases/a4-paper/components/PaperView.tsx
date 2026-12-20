import { useStaticRender, useViewRole } from '@lincyaw/host'
import { Children, type ReactNode } from 'react'

// Lecture playback shares the web bundle. Only the reader needs the comparison tabs.
export default function PaperView({ children }: { children?: ReactNode }) {
  const [paper, comparison] = Children.toArray(children)
  const reader = useViewRole() === 'reader'
  const printed = useStaticRender()
  return reader && !printed && comparison ? comparison : paper
}
