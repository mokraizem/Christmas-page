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
  morning: 'It snowed all night. The last gift is for you.',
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
  { art: 'tree', picture: 'a fir tree on red paper', title: 'Merry Christmas', message: 'A tree goes up one branch at a time, and so does a good website. Tell me what yours should do, and we’ll agree on the first step together.\nLet’s start small and build it well.' },
  { art: 'robin', picture: 'a robin in the snow', title: 'Merry Christmas', message: 'This bird doesn’t wait for spring to sing. Your website doesn’t have to wait either. Send me the idea as it is, even half finished.\nI’d like to hear it.' },
  { art: 'noel', picture: 'the word Noel in yellow letters', title: 'Noel', message: 'Four letters, and everybody knows what it means. Tell me in one sentence what you need: a website, an online shop, a booking system. That’s enough to start.\nThe details can come later.' },
  { art: 'night', picture: 'two houses under the moon', title: 'Silent night', message: 'Good ideas often turn up when the house is quiet. If one is keeping you awake tonight, write it down and send it to me in the morning.\nWe’ll make a plan for it.' },
  { art: 'candle', picture: 'a candle', title: 'Merry Christmas', message: 'One light is enough to see the whole room. One honest talk can do the same for your project: what you need, what it costs and when it’s ready.\nThen we sign and begin.' },
];

export const contact = {
  email: 'kraizemmo@gmail.com',
  phone: '+970 593 661 876',
  github: 'github.com/mokraizem',
};

export const gift = {
  tag: 'To Client',
  title: 'Merry Christmas',
  message: 'I’m Mohammed, and I build websites and web apps. If you need one in the new year, I’d like to build it with you.\nLet’s sign the contract and get started.',
};
