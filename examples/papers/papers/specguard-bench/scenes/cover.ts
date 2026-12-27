import { branch, paperCover } from '@lincyaw/addon-motion/paper/cover'
import { bad, good, header, palette, sample } from './paper.ts'

export default paperCover(alt => branch(alt, good, bad, sample), header, palette)
