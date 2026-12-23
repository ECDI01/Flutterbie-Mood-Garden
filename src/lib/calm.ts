// Breathe & relax content, from the approved preview. Free: 1 minute, calm breath, box breathing,
// one-minute pause and 5-4-3-2-1 grounding. Everything else, and 3/5/10 minutes, is Pro (Casey's rule).
export type Calm = {
  k: string;
  t: 'b' | 'm';
  n: string;
  d: string;
  pro: boolean;
  p?: [string, number, number][];
  s?: [string, number][];
};
export const CALM: Calm[] = [
  {
    k: 'calm',
    t: 'b',
    n: 'Calm breath',
    d: 'In for 4, out for 6. A slower breath out helps you settle.',
    pro: false,
    p: [
      ['Breathe in', 4, 1],
      ['Breathe out', 6, 0.55],
    ],
  },
  {
    k: 'box',
    t: 'b',
    n: 'Box breathing',
    d: 'In, hold, out, hold, for 4 each. Steady and even.',
    pro: false,
    p: [
      ['Breathe in', 4, 1],
      ['Hold', 4, 1],
      ['Breathe out', 4, 0.55],
      ['Hold', 4, 0.55],
    ],
  },
  {
    k: '478',
    t: 'b',
    n: '4-7-8 wind-down',
    d: 'In for 4, hold for 7, out for 8. Lovely before sleep.',
    pro: true,
    p: [
      ['Breathe in', 4, 1],
      ['Hold', 7, 1],
      ['Breathe out', 8, 0.55],
    ],
  },
  {
    k: 'sigh',
    t: 'b',
    n: 'Sigh it out',
    d: 'Two breaths in through the nose, one long sigh out.',
    pro: true,
    p: [
      ['Breathe in', 2, 0.85],
      ['A little more', 1, 1],
      ['Long sigh out', 6, 0.55],
    ],
  },
  {
    k: 'pause',
    t: 'm',
    n: 'One-minute pause',
    d: 'A tiny reset you can do anywhere.',
    pro: true, // all guided meditations are Pro (Casey, 23 Dec)
    s: [
      ['Find a comfortable way to sit or stand.', 8],
      ['Let your shoulders drop, just a little.', 8],
      ['Notice your breath, just as it is. No need to change it.', 12],
      ['Listen for three sounds around you.', 12],
      ['Feel your feet on the ground.', 10],
      ["When you're ready, gently come back.", 10],
    ],
  },
  {
    k: 'ground',
    t: 'm',
    n: '5-4-3-2-1 grounding',
    d: 'Use your senses to come back to the here and now.',
    pro: true, // all guided meditations are Pro (Casey, 23 Dec)
    s: [
      ['Look around. Find five things you can see.', 16],
      ['Notice four things you can feel, like your clothes or the chair.', 16],
      ['Listen for three things you can hear.', 15],
      ['Notice two things you can smell.', 12],
      ['Notice one thing you can taste.', 10],
      ["You're here, right now. Well done.", 8],
    ],
  },
  {
    k: 'body',
    t: 'm',
    n: 'Gentle body scan',
    d: 'Slowly notice each part of your body, from your toes to your head.',
    pro: true,
    s: [
      ['Get comfortable, sitting or lying down. Let your eyes close if you like.', 25],
      ['Bring your attention to your toes and feet. Just notice them.', 30],
      ['Move up to your ankles, calves and knees.', 30],
      ['Notice your thighs and hips. Let them feel heavy.', 30],
      ['Notice your tummy rising and falling as you breathe.', 30],
      ['Move to your chest and your back. Soften anything that feels tight.', 30],
      ['Notice your shoulders, arms and hands.', 30],
      ['Notice your neck, jaw and face. Let your jaw loosen.', 30],
      ['Now notice your whole body, all at once.', 30],
      ['Take a slightly deeper breath, and gently come back.', 15],
    ],
  },
  {
    k: 'kind',
    t: 'm',
    n: 'Kindness to yourself',
    d: "Offer yourself the warmth you'd give a good friend.",
    pro: true,
    s: [
      ['Settle in and take a few easy breaths.', 25],
      ['Think of someone who makes you smile. Notice the warm feeling.', 30],
      ['Now turn that same warmth towards yourself.', 30],
      ['Silently say: May I be kind to myself today.', 30],
      ["May I be gentle with whatever I'm feeling.", 30],
      ['May I rest when I need to.', 30],
      ['Let the words go, and just sit with the warmth.', 30],
      ["When you're ready, gently come back.", 15],
    ],
  },
  {
    k: 'gardenwalk',
    t: 'm',
    n: 'A walk in your garden',
    d: 'Picture a slow, peaceful wander through your own garden.',
    pro: true,
    s: [
      ['Close your eyes if you like, and take a slow breath.', 25],
      ['Imagine stepping into your garden on a soft, warm morning.', 30],
      ["Notice the colours of the flowers you've grown.", 30],
      ['Hear the bees humming gently as they visit each bloom.', 30],
      ['Feel the sun on your face and the grass under your feet.', 30],
      ['A butterfly lands nearby, resting on a stem. Watch it for a while.', 30],
      ['Find a cosy spot and simply rest here.', 30],
      ["When you're ready, take a deep breath and gently come back.", 15],
    ],
  },
  {
    k: 'clouds',
    t: 'm',
    n: 'Clouds drifting by',
    d: 'Watch busy thoughts float past like clouds, without chasing them.',
    pro: true,
    s: [
      ['Settle in and let your breath slow down by itself.', 25],
      ['Picture a wide, soft sky above your garden.', 30],
      ['When a thought pops up, imagine placing it on a passing cloud.', 30],
      ['Watch the cloud drift slowly across the sky.', 30],
      ['No need to push it away or follow it. Just let it float.', 30],
      ['Another thought? Pop it on the next cloud.', 30],
      ['Notice the clear blue sky between the clouds.', 30],
      ["When you're ready, take a slow breath and gently come back.", 15],
    ],
  },
  {
    k: 'rain',
    t: 'm',
    n: 'Gentle rain',
    d: 'A slow wind-down with the sound of soft rain. Lovely before bed.',
    pro: true,
    s: [
      ['Get cosy, and let your eyes close if you like.', 25],
      ['Imagine soft rain falling on the leaves in your garden.', 30],
      ["Each drop is slow and light. There's nowhere you need to be.", 30],
      ['With every breath out, let your body sink a little deeper.', 30],
      ["The flowers are drinking up the rain, just as you're resting.", 30],
      ['Let the sound of the rain wash over you.', 30],
      ['Your garden will be fresh and green tomorrow.', 30],
      ['Rest here for as long as you like.', 15],
    ],
  },
  {
    k: 'thanks',
    t: 'm',
    n: 'A thankful heart',
    d: 'Gently bring to mind the small good things in your day.',
    pro: true,
    s: [
      ['Take a few easy breaths and let yourself settle.', 25],
      ['Think of one small thing that went well today.', 30],
      ['Notice how it feels to remember it.', 30],
      ["Now think of someone you're glad to have in your life.", 30],
      ['Picture them smiling, and let that warmth grow.', 30],
      ["Think of one thing about yourself you're thankful for.", 30],
      ['Hold all three gently, like flowers in your hands.', 30],
      ["When you're ready, gently come back.", 15],
    ],
  },
];
export const CALM_LEN: [number, boolean][] = [
  [1, false],
  [3, true],
  [5, true],
  [10, true],
]; // minutes, Pro?
export const RELAX = ['Tense', 'A bit tense', 'Okay', 'Calm', 'Very calm'];
// Recorded meditations (made by Casey). A meditation with a clip lasts exactly the clip's length.
export const CLIPS: Record<string, number> = {
  'body|f': require('../../assets/audio/body-f.mp3'),
  'body|m': require('../../assets/audio/body-m.mp3'),
};
export const clipFor = (k: string, voice: 'f' | 'm') => CLIPS[k + '|' + voice] ?? CLIPS[k + '|f'] ?? CLIPS[k + '|m'] ?? null;
