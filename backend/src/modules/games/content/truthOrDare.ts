export const TOD_CATEGORIES = ['romantic', 'funny', 'personal'] as const;
export type TodCategory = (typeof TOD_CATEGORIES)[number];
export type TodKind = 'truth' | 'dare';

export const TRUTH_OR_DARE: Record<TodCategory, Record<TodKind, string[]>> = {
  romantic: {
    truth: [
      'What was your favourite moment with me this month?',
      'When did you first realise you were falling for me?',
      'What is something small I do that makes you melt?',
      'What do you miss most when we are apart?',
      'Which photo of us do you look at the most, and why?',
      'What did you think the very first time you saw me?',
      'What is the most loved I have ever made you feel?',
      'What are you most excited for us to do next?',
    ],
    dare: [
      'Send a 10-second voice note about what you adore in me.',
      'Write a two-line love poem and type it here.',
      'Describe our next first hug in three words.',
      'Change my contact name to something sweet and tell me what it is.',
      'Send me the last photo of us you saved.',
      'Tell me three things you love about me without using "love".',
      'Set our photo as your wallpaper until tomorrow.',
      'Plan our next date in one sentence.',
    ],
  },
  funny: {
    truth: [
      'What is my funniest habit that you secretly love?',
      'What was your most awkward moment around me?',
      'What is the silliest thing you have ever done to impress me?',
      'Which song do you know every word of but would never admit?',
      'What is the weirdest dream you have had about us?',
      'If I were an animal, which one would I be?',
      'What is the pettiest thing you have been annoyed at me for?',
      'What did you do as a child that your family still brings up?',
    ],
    dare: [
      'Send your funniest selfie from this week in Chat.',
      'Do your best impression of me in a voice note.',
      'Type your next message with your elbows.',
      'Describe me as if you were selling me on television.',
      'Send the last emoji you used and explain it.',
      'Talk like a movie trailer narrator until your next turn.',
      'Invent a new nickname for me on the spot.',
      'Show me the strangest thing within arm’s reach.',
    ],
  },
  personal: {
    truth: [
      'What is one dream you want us to reach together?',
      'What makes you feel most cared for?',
      'What is something you have wanted to tell me lately?',
      'What are you proudest of this year?',
      'When do you feel most like yourself?',
      'What is a fear you would like us to face together?',
      'What did a hard season teach you?',
      'How can I support you better this week?',
    ],
    dare: [
      'Share one thing you are grateful for today.',
      'Name one promise you will keep for me this week.',
      'Write down a goal and let me hold you to it.',
      'Tell me about a photo from your childhood.',
      'Send a thank-you message to someone right now.',
      'Name three words for how you feel at this moment.',
      'Pick a small daily ritual for us to start tomorrow.',
      'Tell me a story I have never heard.',
    ],
  },
};
