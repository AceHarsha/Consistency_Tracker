export type MascotMood = 'ecstatic' | 'focused' | 'worried';

export interface MotivationContext {
  mood: MascotMood;
  greeting: string;
  bannerTitle: string;
  bannerQuote: string;
  mascotLine: string;
}

export function getMotivationState(params: {
  firstName: string;
  todayTotal: number;
  todayCompleted: number;
  currentStreak: number;
  yesterdayMissedStreak: boolean;
  hour: number;
}): MotivationContext {
  const {
    firstName,
    todayTotal,
    todayCompleted,
    currentStreak,
    yesterdayMissedStreak,
    hour,
  } = params;

  const timeGreeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const greeting = `${timeGreeting}, ${firstName}`;

  const rate = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;
  const isPastAfternoon = hour >= 15;

  if (todayTotal === 0) {
    if (yesterdayMissedStreak) {
      return {
        mood: 'worried',
        greeting,
        bannerTitle: 'Fresh slate today',
        bannerQuote: 'Yesterday slipped away — add one small win to spark a new streak.',
        mascotLine: 'Missed you yesterday! Ready for one tiny task today?',
      };
    }
    return {
      mood: isPastAfternoon ? 'worried' : 'focused',
      greeting,
      bannerTitle: 'Plan your day',
      bannerQuote: 'A short list of clear priorities beats an endless mental checklist.',
      mascotLine: isPastAfternoon
        ? "Still quiet today! Let's jot down one quick win."
        : "What's our main focus today? Tap + to begin!",
    };
  }

  if (rate === 100) {
    return {
      mood: 'ecstatic',
      greeting,
      bannerTitle: '100% Complete!',
      bannerQuote:
        currentStreak > 1
          ? `Clean sweep! That's ${currentStreak} days of steady momentum.`
          : 'Clean sweep! Every single task checked off today.',
      mascotLine:
        currentStreak >= 3
          ? `Unstoppable! ${currentStreak}-day streak glowing bright!`
          : 'You crushed every task today! Happy dance time!',
    };
  }

  if (rate >= 80) {
    return {
      mood: 'ecstatic',
      greeting,
      bannerTitle: 'Almost there!',
      bannerQuote: `${rate}% done — just a tiny nudge to wrap up the day cleanly.`,
      mascotLine: 'So close to a clean sweep! Finish strong!',
    };
  }

  if (rate >= 50) {
    return {
      mood: 'focused',
      greeting,
      bannerTitle: 'Momentum boost',
      bannerQuote: `Halfway past the hill at ${rate}%. Keep the rhythm going!`,
      mascotLine: "You're in the zone! One more check will feel great.",
    };
  }

  if (rate >= 1) {
    return {
      mood: 'focused',
      greeting,
      bannerTitle: 'Off to a solid start',
      bannerQuote: `${todayCompleted} of ${todayTotal} done. Small steps compound fast.`,
      mascotLine: 'Nice start! Which task are we tackling next?',
    };
  }

  // 0% completed with tasks on the list
  if (yesterdayMissedStreak) {
    return {
      mood: 'worried',
      greeting,
      bannerTitle: 'Bounce-back day',
      bannerQuote: 'Never miss twice — knock out just one task to rebuild your streak.',
      mascotLine: "Yesterday got away from us. Let's save today's streak!",
    };
  }

  if (isPastAfternoon) {
    return {
      mood: 'worried',
      greeting,
      bannerTitle: 'Afternoon check-in',
      bannerQuote: 'Still time for a comeback — pick the easiest task first.',
      mascotLine: "Day's flying by! Knock out one quick task with me?",
    };
  }

  return {
    mood: 'focused',
    greeting,
    bannerTitle: 'Ready when you are',
    bannerQuote: `${todayTotal} ${todayTotal === 1 ? 'task' : 'tasks'} queued. Start with your top priority.`,
    mascotLine: 'Fresh day, warm tea, ready to check off #1!',
  };
}
