export interface TreeNote {
  id: number;
  label: string;
  title: string;
  body: string;
  ornamentColor: string;
}

export interface FinalWish {
  eyebrow: string;
  title: string;
  body: string;
  signOff: string;
  senderName: string;
}

export interface GreetingConfig {
  openingGreeting: string;
  openingSubtitle: string;
  notes: TreeNote[];
  finalWish: FinalWish;
}

export const DEFAULT_CONFIG: GreetingConfig = {
  openingGreeting: 'Merry Christmas! 🎄',
  openingSubtitle: 'A little holiday surprise, just for you',
  notes: [
    {
      id: 1,
      label: 'First ornament',
      title: 'Really glad we started talking',
      body: 'Getting to know you lately has honestly been really cool. You are super easy to talk to, and chatting with you is always fun.',
      ornamentColor: '#b9444c',
    },
    {
      id: 2,
      label: 'Good vibes',
      title: 'Thanks for the laughs',
      body: 'Here is to the random conversations, the good jokes, and the chill energy you bring every time we talk. Hope you get to slow down and enjoy the holidays.',
      ornamentColor: '#d9a756',
    },
    {
      id: 3,
      label: 'New year ahead',
      title: 'Wishing you a great year',
      body: 'Hope the year coming up treats you really well—with plenty of fun plans, good memories, and everything you have been hoping for.',
      ornamentColor: '#4c8f78',
    },
  ],
  finalWish: {
    eyebrow: 'Final Christmas Wish',
    title: 'Have the very best Christmas!',
    body: 'So glad we crossed paths and started talking. Wishing you a cozy holiday full of good food, good company, and zero stress. Enjoy every bit of it!',
    signOff: 'Merry Christmas,',
    senderName: 'Gahan Raj Dangol',
  },
};
