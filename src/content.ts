/** Every word on the page lives here. Replace the text in [brackets] with your own. */

export const captions = {
  window: 'It has been snowing since three. Wipe the glass and look out.',
  squareDark: 'Five o’clock, and the square is still dark. Keep scrolling.',
  squareLit: 'Drag the tree to turn it. Click it to change the lights.',
  tree: 'Home again, and the box is down from the attic. Hang what you like, where you like.',
  baking: 'Cut, ice, eat. The first tray is only for tasting.',
  cards: 'Five cards came this week. Double-click one to read it.',
  bells: 'Eight bells, low to high. “Jingle Bells” starts like this:',
  bellsDone: 'That was it. Double-click the beam to hear what you played.',
  midnight: 'Everyone is asleep but one. Pull the red hand to midnight.',
  midnightStruck: 'Midnight. Double-click the moon and it strikes twelve.',
  morning: 'It snowed all night. This one has your name on it.',
  morningOpen: 'Double-click the paper to crumple it.',
  name: 'Click a letter to ring it. Double-click for more snow.',
};

/** The name that closes the page. */
export const name = 'Nirmeen';

export const sign = ['Merry', 'Christmas'];

export type CardArt = 'tree' | 'robin' | 'noel' | 'night' | 'candle';

export interface Greeting {
  art: CardArt;
  picture: string;
  title: string;
  message: string;
  from: string;
}

/** About sixty words fit in each message. */
export const greetings: Greeting[] = [
  { art: 'tree', picture: 'a fir tree on red paper', title: 'Merry Christmas', message: '[First message]', from: '[Name]' },
  { art: 'robin', picture: 'a robin in the snow', title: 'Merry Christmas', message: '[Second message]', from: '[Name]' },
  { art: 'noel', picture: 'the word Noel in yellow letters', title: 'Noel', message: '[Third message]', from: '[Name]' },
  { art: 'night', picture: 'two houses under the moon', title: 'Silent night', message: '[Fourth message]', from: '[Name]' },
  { art: 'candle', picture: 'a candle', title: 'Merry Christmas', message: '[Fifth message]', from: '[Name]' },
];

export const gift = {
  tag: 'To [name]',
  title: 'Merry Christmas',
  message: '[Your message to them, signed with your name.]',
};
