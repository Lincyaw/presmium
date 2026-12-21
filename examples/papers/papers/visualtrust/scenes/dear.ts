import gym from '../figures/gym.jpg'
import masked from '../figures/masked.jpg'
import { accent, arrow, at, bad, focus, ink, mid, muted, path, photo, scene, show, swap, txt, yellow } from './paper.ts'

// One focus frame follows the model through its three roles. The upper
// route carries the original video straight from the check to the reader.
function flow() {
  const bypass = path('M112 51V35Q112 18 129 18H304M696 18H871Q888 18 888 35V49M880 40L888 49 896 40', muted, 2.5)
    + mid(500,25,'No conflict means no edits.',21,muted)
  const selected = `<g style="transform:translateX(calc(38.8% * (var(--mask) + var(--read))))">
    ${focus(2,56,220,59)}</g>`
  const checker = path('M26 84a13 13 0 1 0 26 0a13 13 0 1 0-26 0M49 94L58 103',accent,4)
    + txt(73,94,'Checker',25,ink,710)
  const selector = path('M411 79V72H420M435 72H444V79M411 92V99H420M435 99H444V92M416 85H439',accent,4)
    + txt(458,94,'Selector',25,ink,710)
  const reader = path('M789 86Q807 60 825 86Q807 112 789 86M802 86a5 5 0 1 0 10 0a5 5 0 1 0-10 0',accent,3.5)
    + txt(835,94,'Fresh reader',24,ink,710)
  return show('1 - .6 * (var(--mask) - var(--route))',bypass)
    + show('var(--check) - var(--route)',selected)
    + at(14,0,checker) + at(16,0,selector) + at(5,0,reader)
    + mid(306,78,'Conflict',20,bad) + arrow(233,96,379,bad)
    + mid(694,78,'Video',20,accent) + arrow(621,96,767)
}

function frame() {
  // Only the two caption tracks change. Wipe across them while the lifter
  // and the bar stay in the same location, including during reverse seeks.
  return photo(gym,0,134,480)
    + `<g style="clip-path:inset(0 calc(100% - 44% * var(--mask)) 79% 0) fill-box">
      ${photo(masked,0,134,480)}</g>`
    + show('1 - var(--read)',`<rect x="12" y="146" width="191" height="47" rx="5" fill="none"
      stroke="${yellow}" stroke-width="3"/>`)
}

function choices() {
  return txt(0,0,'A. Bench press',24,accent,760)
    + txt(248,0,'B. Seated row',24)
    + txt(0,40,'C. Leg press',24) + txt(248,40,'D. Running',24)
}

function details() {
  return txt(517,164,'Identify the exercise',26,ink,720)
    + swap(517,222,'var(--check) + var(--mask) + var(--read) + var(--route)',[
      txt(0,-9,'The caption says “leg press.”',24,bad,700)
        + txt(0,33,'DEAR needs no additional training.',22,accent,680) + txt(0,64,'The checker flags a conflict.',22)
        + txt(0,95,'The selector decides what to hide.',22)
        + txt(0,126,'A fresh reader sees the resulting video',22)
        + txt(0,157,'without the report or a prior answer.',22),
      txt(0,0,'The checker gets the video and question',23)
        + txt(0,31,'without the answer choices.',23)
        + txt(0,79,'Conflict report',21,muted,680)
        + txt(0,116,'His arms lift a bar.',26,accent,700)
        + txt(0,152,'The caption says “leg press.”',26,bad,700),
      txt(0,0,'The question asks about the movement.',23)
        + txt(0,55,'The selector masks the caption',25,accent,700)
        + txt(0,88,'and keeps the lift in view.',25,accent,700)
        + txt(0,134,'If the question asked what the text says,',21,muted)
        + txt(0,161,'the reader would need that caption.',21,muted),
      choices()
        + txt(0,100,'The reader gets the edited video, question',22)
        + txt(0,131,'and choices. It never sees the report.',22),
      txt(0,0,'No conflict',24,ink,710) + txt(455,0,'2 calls',24,ink,710,'end')
        + txt(0,32,'The reader sees the original video.',22,muted)
        + txt(0,94,'Conflict',24,accent,710) + txt(455,94,'4 calls',24,accent,710,'end')
        + txt(0,126,'The selector uses two extra calls.',22,muted)
        + txt(0,163,'Here the reader answers “bench press.”',23,accent,700),
    ])
}

export default scene(['map','check','mask','read','route'], () =>
  frame() + show('var(--map)',flow()) + details())
