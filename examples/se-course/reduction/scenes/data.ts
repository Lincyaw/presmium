// Exact strings transcribed from Reduction.pdf pp18,31,33. No real browser failure is executed here.
export const HTML = '<SELECT NAME="priority" MULTIPLE SIZE=7>'
export const BASELINE = '<SELECT NAty" MULTIPLE SIZE=7>'
export const INSERTION = 'ME="priori'
export const INSERT_AT = 10
export const MINIMIZED = '<SELECT>'
export const CELLS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
export const labFails = (kept: readonly string[]) => kept.includes('b') && kept.includes('g')
