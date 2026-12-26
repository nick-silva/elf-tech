// The words for the link that anyone can open (the page try/). Nobody set this visitor up, so nothing here says a name, a wish list or how
// they have behaved, and it reads the same on any day of the year. It is the same shape as one child's setup, and change whatever you like.
const ANYONE = {
  name: 'builder', // fills in for a name: "Welcome, builder"
  badge: [
    ['Visitor badge', 'accepted'],
    ['Boots', 'snow noted'],
    ['Cocoa ration', 'approved']
  ],
  last: ['Workshop door', 'open'], // the badge's last line. A child's own link says "Nice list, confirmed" there
  welcome: 'Everything checks out. Mind the ice on the step.',
  santa: [
    'Hello, and come in out of the cold. Santa here, on the workshop line. We do not get many visitors, so this is a treat.',
    'People think we only work in December. This is Elf Tech, and it never stops. My engineers draw up building sets down here, and their printers make every single brick.',
    'They can always use a builder who can follow a drawing and is not afraid of a big box of bricks. Today that could be you. The first box on the bench is called Pyramid of the Golden Scorpion.',
    'Everything you build lives in here, inside Elf Tech, and it is yours. Go and meet my chief engineer. I will be back when you have finished.'
  ],
  ending:
    'You built every bit of that yourself, one brick at a time. Thank you for visiting my workshop. The door is open whenever you like.',
  // lines in the workshop that only fit somebody we know, or one special evening
  reword: [
    ['has asked for you by name', 'has asked for you'],
    ['engineer access tonight', 'engineer access today']
  ],
  start: [42, -90] // where the signal starts, the same for everyone
};
