export { dropChangedSections, trimToDeck } from './audience.ts'
export { configuredLectureVoice, lectureGap, lectureVideoOptions, lectureVoice, lexiconOf, maximumDuration, narrationVoice, prepareNarrationVoices } from './config.ts'
export type { LectureVideoOptions, LectureVoice } from './config.ts'
export { blockDrift, blockKey, blockOf, eventDrift, irHash, playedBlocks, referencedBlocks, sectionHashes, trackBlock, unchanged } from './drift.ts'
export type { BlockDrift, EventDrift, Grade } from './drift.ts'
export { bindEvents, editUtterance, resynthesizedTrack, transcribedTrack } from './editing.ts'
export type { SegmentTranscript } from './editing.ts'
export { clockText, fileStem } from './format.ts'
export { lectureTiming, narrationCharacters, overLimit } from './lecture-timing.ts'
export type { LectureTiming, StepTiming } from './lecture-timing.ts'
export { LECTURE_MESSAGES, LECTURE_TOOL_ERRORS, missingVoiceover } from './messages.ts'
export type { LectureMessages } from './messages.ts'
export { CUE_COMMANDS, cueProblem, lectureRole, parseCue, spokenText } from './narration.ts'
export type { CueCommand, CueMark, SpokenText } from './narration.ts'
export { lecturePlan, otherFormSteps, plannedAnimations, plannedUtterances, sectionHints } from './plan.ts'
export type { LecturePlan, PlannedAnimation, PlannedCue, PlannedParagraph, PlannedPiece, PlannedSection, PlanProblem } from './plan.ts'
export { recordedTrack, sectionSpan, simplifyPath, spliceSection } from './recording.ts'
export type { PathPoint, Recording, TrackHead } from './recording.ts'
export { scriptTrack } from './script-track.ts'
export type { Clip, CutAnimation, RecordingClip, ScriptHead } from './script-track.ts'
export { anchorOf, animationTimings, lastIndexAt, playsStep, startingStop, stepStops, textPieces, timedEvents, trackChapters, utteranceAt, voicedLengths, wordTime } from './timing.ts'
export { burnedCaption, captionBudget, captionChunkAt, captionChunks, captionGroups, captionGroupAt, captionWidth, trackCaptionGroups } from './captions.ts'
export type { CaptionGroup, TimedCaption } from './captions.ts'
export { applyCaptionVisibility, captionVisibleAt, visibleCaptionGroups } from './caption-visibility.ts'
export type { StepStop, TextPiece, TimedEvent, TrackChapter } from './timing.ts'
export {
  audioSegments,
  CLIP_FILE,
  defaultTrack,
  CLIPS_DIR,
  eventLine,
  formatTrack,
  LECTURE_ID,
  LECTURE_VOICEOVER_CHECK,
  LECTURE_RENDERER,
  LECTURES_DIR,
  parseTrack,
  PLAYER_RENDERER,
  SCRIPT_TRACK,
  sortEvents,
  spokenDuration,
  TRACK_ID,
  TRACK_VERSION,
  trackDuration,
  utteranceLine,
} from './track.ts'
export type { AudioSegment, LectureTrack, MediaSegment, TrackBlock, Translation, Utterance, VideoSegment, Voice, Word } from './track.ts'
export { isStale, translationDigest, translationItems } from './translation.ts'
export type { TranslationItem } from './translation.ts'
export { captionLanguages, captionsVtt, captionText, chaptersVtt, eventsVtt, vttTime } from './vtt.ts'
export type { Captions } from './vtt.ts'
export { charOffset, isWide, locate, realign, trackWords, wordIndexAt } from './words.ts'
export { cueFor, narrationDraft, narrationSource } from './writeback.ts'
export type { DraftSection, DraftStep, NarrationDraft, NarrationSource } from './writeback.ts'
