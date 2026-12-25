/** Every word on the page lives here. */

/** Phones and tablets are tapped, not clicked. */
const touch = matchMedia('(pointer: coarse)').matches;

export const captions = {
  window: 'It has been snowing since three. Wipe the glass and look out.',
  squareDark: 'Five o’clock, and the square is still dark. Keep scrolling.',
  squareLit: `Drag the tree to turn it. ${touch ? 'Tap' : 'Click'} it to change the lights.`,
  tree: 'Home again, and the box is down from the attic. Hang what you like, where you like.',
  baking: 'Cut, ice, eat. The first tray is only for tasting.',
  cards: `Five cards came this week. ${touch ? 'Tap' : 'Double-click'} one to read it.`,
  bells: 'Eight bells, low to high. “Jingle Bells” starts like this:',
  bellsDone: `That was it. ${touch ? 'Double-tap' : 'Double-click'} the beam to hear what you played.`,
  midnight: 'Everyone is asleep but one. Pull the red hand to midnight.',
  midnightStruck: `Midnight. ${touch ? 'Double-tap' : 'Double-click'} the moon and it strikes twelve.`,
  morning: 'It snowed all night. This one has your name on it.',
  morningOpen: `${touch ? 'Double-tap' : 'Double-click'} the paper to crumple it.`,
  openGift: 'Open the gift',
};

export const sign = ['Merry', 'Christmas'];

export type CardArt = 'tree' | 'robin' | 'noel' | 'night' | 'candle';

export interface Greeting {
  art: CardArt;
  picture: string;
  title: string;
  message: string;
}

/** About sixty words fit in each message. */
export const greetings: Greeting[] = [
  { art: 'tree', picture: 'a fir tree on red paper', title: 'Merry Christmas', message: 'Nobody is cheerful every day, and you don’t have to be. On the hard days, remember that there are people who are so glad you’re here.\nKeep your head up, dear! ❤️' },
  { art: 'robin', picture: 'a robin in the snow', title: 'Merry Christmas', message: 'This little bird sings in the middle of winter. You’ll find your song again too, and I’ll be so happy to hear it.\nSing soon, dear! ❤️' },
  { art: 'noel', picture: 'the word Noel in yellow letters', title: 'Noel', message: 'I hope today brings you one good laugh, something warm to drink and somebody to hug. You deserve all three.\nSmile, dear! ❤️' },
  { art: 'night', picture: 'two houses under the moon', title: 'Silent night', message: 'If tonight feels too quiet, you’re still not alone. Somebody is thinking of you right now and hoping you’re all right.\nSleep well, dear! ❤️' },
  { art: 'candle', picture: 'a candle', title: 'Merry Christmas', message: 'One small light is enough for a dark room, and you’ve been that light for other people. Tonight, let them be yours.\nShine on, dear! ❤️' },
];

export const gift = {
  tag: 'To Nirmeen',
  title: 'Merry Christmas',
  message: 'There is people who care for you and love to see you happy in the end .\nCheer up Dear ! ❤️',
};
