import { pointViews } from '../../kit/templates/three.ts'
import { lessonFrame, type Lesson } from './teach.ts'

export default pointViews(({ root, parameters }, drawing) =>
  lessonFrame(root, parameters as unknown as Lesson, drawing))
