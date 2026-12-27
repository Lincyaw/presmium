import type { ViewerPlugin } from '@lincyaw/viewer'
import { currentLocale } from '@lincyaw/host'
import { CAPTURE_PARAM } from '@lincyaw/kernel'
import { LECTURE_MESSAGES } from '../domain/index.ts'
import LectureView from './LectureView.tsx'
import PlayerPanel from './PlayerPanel.tsx'
import PlayLectureButton from './PlayLectureButton.tsx'
import PresenterControls from './PresenterControls.tsx'
import RecorderPanel from './RecorderPanel.tsx'
import { exporting, keyboardPlayer, setViewerContext, watchLectureList } from './state.ts'
import { presenterPlay } from './remote.ts'

const plugin: ViewerPlugin = (ctx) => {
  setViewerContext(ctx)
  watchLectureList()
  if (exporting) document.documentElement.classList.add('pm-lecture-exporting')
  ctx.registerView({
    id: 'lecture',
    get label() {
      return LECTURE_MESSAGES[currentLocale()].view
    },
    kind: 'overlay',
    component: LectureView,
    // Kept for lecture links and choosing a recorded track; playback is part of the presentation's controls.
    hidden: true,
  })
  ctx.registerLayer({ id: 'presmium.lecture.player', component: PlayerPanel, views: ['present'], scope: exporting ? 'view' : 'bar' })
  // A script can be loaded for the Play button while Space still advances one manual stop.
  ctx.registerAction({ id: 'presmium.lecture.play', keys: [' '], views: ['present'], run: (_viewer, event) => {
    const player = keyboardPlayer.getSnapshot()
    if (!player || player.manual) return false
    if (event?.repeat) return true
    if (player.playing || player.preparing.getSnapshot()) player.pause()
    else void player.play()
  } })
  ctx.registerLayer({ id: 'presmium.lecture.play', component: PlayLectureButton, views: ['present'], scope: 'bar' })
  // The presenter view drives the audience's lecture from its own window; Space plays and pauses it there too.
  ctx.registerLayer({ id: 'presmium.lecture.presenter', component: PresenterControls, views: ['presenter'], scope: 'bar' })
  ctx.registerAction({ id: 'presmium.lecture.presenter-play', keys: [' '], views: ['presenter'], run: (_viewer, event) => {
    const remote = presenterPlay.getSnapshot()
    if (!remote) return false
    if (!event?.repeat) remote.playPause()
  } })
  // Captures and video exports contain the presentation, without author recording controls.
  const capturing = typeof location !== 'undefined' && new URLSearchParams(location.search).has(CAPTURE_PARAM)
  if (!capturing && !exporting) ctx.registerLayer({ id: 'presmium.lecture.recorder', component: RecorderPanel, views: ['present'], scope: 'view' })
}

export default plugin
