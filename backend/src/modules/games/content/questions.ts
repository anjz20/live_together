export interface ChoiceQuestion {
  text: string;
  options: string[];
}

const pair = (a: string, b: string): ChoiceQuestion => ({ text: 'Would you rather…', options: [a, b] });

export const WOULD_YOU_RATHER: ChoiceQuestion[] = [
  pair('A cozy movie night in', 'A midnight drive with music'),
  pair('Sunrise coffee together', 'A sunset walk on the beach'),
  pair('Cook dinner together', 'Order our favourite takeout'),
  pair('Get a handwritten letter', 'Get a surprise voice note'),
  pair('Relive our first date', 'Skip ahead to our next trip'),
  pair('A cabin in the mountains', 'A tiny flat by the sea'),
  pair('Slow dance in the kitchen', 'Sing karaoke badly together'),
  pair('Have one long visit a year', 'Have many short visits'),
  pair('Always know what I am thinking', 'Always know how to cheer me up'),
  pair('Plan every detail of a trip', 'Book a one-way ticket and see'),
  pair('Adopt a cat together', 'Adopt a dog together'),
  pair('Breakfast in bed', 'A candlelit dinner'),
  pair('Rewatch our comfort show', 'Start something brand new'),
  pair('Stargaze on a rooftop', 'Dance in the rain'),
  pair('Matching hoodies', 'Matching secret bracelets'),
  pair('Be great at cooking', 'Be great at giving massages'),
  pair('A weekend with no phones', 'A weekend with no plans'),
  pair('Learn a language together', 'Learn to dance together'),
  pair('Fall asleep on a call', 'Wake up to a good-morning text'),
  pair('A road trip with snacks', 'A train trip with a window seat'),
  pair('Win an argument', 'Get a hug instead'),
  pair('Host a big dinner party', 'Build a blanket fort for two'),
  pair('Live in a big city', 'Live in a quiet village'),
  pair('Teleport to me once a week', 'Pause time for one day a month'),
];

/** Both partners answer about "us". The team scores when the answers match. */
export const COUPLE_QUIZ: ChoiceQuestion[] = [
  { text: 'What is our ideal weekend together?', options: ['A movie marathon', 'A spontaneous road trip', 'Cooking all day', 'Exploring a new city'] },
  { text: 'What is our favourite date-night food?', options: ['Pizza', 'Sushi', 'Something homemade', 'Street food'] },
  { text: 'Who falls asleep first on a call?', options: ['Whoever is in bed', 'The one who promised not to', 'Both at once', 'Neither, we talk all night'] },
  { text: 'What first pulled us together?', options: ['The laughter', 'The long talks', 'Pure chance', 'Undeniable chemistry'] },
  { text: 'What would our song sound like?', options: ['Soft and acoustic', 'Upbeat pop', 'Slow R&B', 'Dramatic movie score'] },
  { text: 'What do we do best as a team?', options: ['Solve problems', 'Make each other laugh', 'Plan adventures', 'Do nothing, perfectly'] },
  { text: 'Where should our next trip be?', options: ['The beach', 'The mountains', 'A big city', 'Somewhere snowy'] },
  { text: 'What is our biggest long-distance superpower?', options: ['Patience', 'Humour', 'Honesty', 'Daily rituals'] },
  { text: 'How do we usually make up after an argument?', options: ['Talk it through', 'A silly joke', 'A long hug (or call)', 'Give it an hour'] },
  { text: 'What would our dream home have?', options: ['A huge kitchen', 'A reading corner', 'A garden', 'A home cinema'] },
  { text: 'What pet would suit us best?', options: ['A cat', 'A dog', 'Something unusual', 'Just plants, please'] },
  { text: 'Which season feels most like us?', options: ['Spring', 'Summer', 'Autumn', 'Winter'] },
  { text: 'What do we talk about most?', options: ['The future', 'Our day', 'Food', 'Complete nonsense'] },
  { text: 'What is our love language as a couple?', options: ['Words', 'Quality time', 'Little gifts', 'Physical touch'] },
  { text: 'What would our movie be?', options: ['A rom-com', 'An adventure', 'A slow indie film', 'A comedy of errors'] },
  { text: 'What time are we at our best?', options: ['Early morning', 'Lazy afternoon', 'Golden hour', 'Past midnight'] },
  { text: 'What is our perfect lazy day?', options: ['Blankets and shows', 'A long brunch', 'Napping', 'Games and snacks'] },
  { text: 'What should we learn together next?', options: ['A language', 'An instrument', 'A new cuisine', 'A dance'] },
];

/** One partner answers about themselves while the other predicts it. */
export const WHO_KNOWS_WHOM: ChoiceQuestion[] = [
  { text: 'What instantly improves a bad day?', options: ['Food', 'A nap', 'Music', 'Talking it out'] },
  { text: 'Pick a superpower.', options: ['Teleportation', 'Reading minds', 'Flying', 'Pausing time'] },
  { text: 'What is the ideal way to spend a birthday?', options: ['A big party', 'A quiet dinner', 'A trip away', 'No fuss at all'] },
  { text: 'Which drink sounds best right now?', options: ['Coffee', 'Tea', 'Something cold and sweet', 'Just water'] },
  { text: 'What is the biggest pet peeve?', options: ['Being late', 'Loud chewing', 'Slow replies', 'Mess'] },
  { text: 'What gets noticed first in a person?', options: ['Smile', 'Eyes', 'Voice', 'Sense of humour'] },
  { text: 'Which chore is the worst?', options: ['Dishes', 'Laundry', 'Cleaning the bathroom', 'Taking out the trash'] },
  { text: 'What would a surprise day off look like?', options: ['Sleeping in', 'Going outside', 'Catching up on life', 'Gaming or shows'] },
  { text: 'Which gift would mean the most?', options: ['A letter', 'Something handmade', 'Tickets to something', 'Something practical'] },
  { text: 'How are big decisions made?', options: ['Gut feeling', 'A pros and cons list', 'Asking everyone', 'Putting it off'] },
  { text: 'Which snack disappears first?', options: ['Chocolate', 'Crisps', 'Fruit', 'Leftovers'] },
  { text: 'What is the go-to karaoke style?', options: ['Power ballad', 'Pop classic', 'Rap, confidently', 'Hiding in the back'] },
  { text: 'What is scarier?', options: ['Spiders', 'Heights', 'Public speaking', 'Horror movies'] },
  { text: 'What is the dream holiday pace?', options: ['Full itinerary', 'One plan a day', 'Totally unplanned', 'Do not leave the pool'] },
  { text: 'Which compliment lands best?', options: ['You are funny', 'You are smart', 'You look great', 'You make me feel safe'] },
  { text: 'What happens when the alarm rings?', options: ['Up immediately', 'One snooze', 'Many snoozes', 'What alarm?'] },
  { text: 'Pick a weather.', options: ['Bright sun', 'Soft rain', 'Fresh snow', 'Cool and cloudy'] },
  { text: 'Which would be hardest to give up for a month?', options: ['Phone', 'Sugar', 'Music', 'Sleeping in'] },
];
