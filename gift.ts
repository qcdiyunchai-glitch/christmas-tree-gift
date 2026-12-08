const assets = import.meta.env.BASE_URL;

// Replace the sample copy and file paths when personalizing your gift.
export const gift = {
  to: '亲爱的你',
  from: '想和你一起过冬的人',
  photo: `${assets}static/photos/winter-memory.webp`,
  photoCaption: '冬天好像总是很长。想到还能和你一起散步，就又觉得它不够长。',
  voiceAudio: '', // Example: `${assets}static/voice.mp3`.
  voiceMessage: '今天如果很冷，我想先把手借给你。再慢慢听你讲，今天都发生了什么。',
  quiz: {
    question: '如果圣诞夜可以多出一小时，你猜我最想怎么过？',
    options: ['再拆一份礼物', '和你走一段没有目的地的路', '躲进被窝睡觉'],
    answer: 1,
    success: '走到哪里都好。只要你在旁边，我就不太想看时间。',
  },
  letter: [
    '圣诞快乐。每年到了这时候，街上的灯就会亮得比平时早一点。我想给你也留一盏。',
    '我最想留下来的，其实是那些很普通的时候。一起走一小段路，听你讲一件小事，或者什么也不做，就这样待在一起。',
    '来年如果下雪，我们就再慢慢走一次。谢谢你，让我有了想一起过的下一个冬天。',
  ],
};
