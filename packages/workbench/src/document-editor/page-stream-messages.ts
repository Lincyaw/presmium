export const PAGE_STREAM_MESSAGES = {
  'zh-CN': {
    draft: '页面草稿', waiting: '正在生成…', save: '保存到文稿', discard: '放弃草稿', confirm: '确认放弃', cancel: '取消',
    discardHint: '放弃这份草稿？', back: '返回文稿', pending: '请等助手完成修改后再保存。',
    partialHint: '内容尚未生成完。只保存已收到的内容？', savePartial: '保存当前内容',
    outdated: '原文已变动或暂时不可编辑。为保护已有修改，草稿暂停写入。',
    page: (index: number, total: number) => '第 ' + index + ' / ' + total + ' 页',
    play: '播放', pause: '暂停', replay: '重播', seek: '播放进度',
  },
  en: {
    draft: 'Page Draft', waiting: 'Generating…', save: 'Save to Document', discard: 'Discard Draft', confirm: 'Discard', cancel: 'Cancel',
    discardHint: 'Discard this draft?', back: 'Back to Document', pending: 'Wait for the assistant to finish editing before saving.',
    partialHint: 'Generation is still in progress. Save only what you have so far?', savePartial: 'Save Current Content',
    outdated: 'The document changed or is unavailable. This draft is paused to protect your edits.',
    page: (index: number, total: number) => 'Page ' + index + ' of ' + total,
    play: 'Play', pause: 'Pause', replay: 'Replay', seek: 'Playback position',
  },
}
