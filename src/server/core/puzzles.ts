export type Puzzle = {
  prompt: string;
  axis: [string, string];
  /** Items already in the CORRECT order (first = top of the ranking). */
  items: { label: string; value: string }[];
};

export const PUZZLES: Puzzle[] = [
  {
    prompt: 'Which came first?',
    axis: ['earliest', 'latest'],
    items: [
      { label: 'Great Pyramid built', value: 'c. 2560 BCE' },
      { label: 'Last woolly mammoths', value: 'c. 2000 BCE' },
      { label: 'Cleopatra dies', value: '30 BCE' },
      { label: 'Oxford University', value: 'c. 1096 CE' },
      { label: 'Aztec Tenochtitlan', value: '1325 CE' },
    ],
  },
  {
    prompt: 'Countries by total area',
    axis: ['biggest', 'smallest'],
    items: [
      { label: 'Canada', value: '9.98 M km²' },
      { label: 'United States', value: '9.83 M km²' },
      { label: 'China', value: '9.60 M km²' },
      { label: 'Brazil', value: '8.52 M km²' },
      { label: 'Australia', value: '7.69 M km²' },
    ],
  },
  {
    prompt: 'Fastest on land',
    axis: ['fastest', 'slowest'],
    items: [
      { label: 'Cheetah', value: '110 km/h' },
      { label: 'Pronghorn', value: '88 km/h' },
      { label: 'Lion', value: '80 km/h' },
      { label: 'Ostrich', value: '70 km/h' },
      { label: 'Usain Bolt', value: '44 km/h' },
    ],
  },
  {
    prompt: 'Planets by temperature',
    axis: ['hottest', 'coldest'],
    items: [
      { label: 'Venus', value: '464 °C' },
      { label: 'Mercury', value: '167 °C' },
      { label: 'Earth', value: '15 °C' },
      { label: 'Mars', value: '−65 °C' },
      { label: 'Neptune', value: '−201 °C' },
    ],
  },
  {
    prompt: 'Caffeine per serving',
    axis: ['most', 'least'],
    items: [
      { label: 'Cup of drip coffee (240 ml)', value: '95 mg' },
      { label: 'Red Bull (250 ml)', value: '80 mg' },
      { label: 'Shot of espresso', value: '63 mg' },
      { label: 'Cup of black tea', value: '47 mg' },
      { label: 'Can of cola (355 ml)', value: '34 mg' },
    ],
  },
  {
    prompt: 'Big places on the map',
    axis: ['largest', 'smallest'],
    items: [
      { label: 'Greenland', value: '2.17 M km²' },
      { label: 'Mexico', value: '1.96 M km²' },
      { label: 'Indonesia', value: '1.90 M km²' },
      { label: 'Alaska', value: '1.72 M km²' },
      { label: 'Texas', value: '0.70 M km²' },
    ],
  },
  {
    prompt: 'Tech launch dates',
    axis: ['earliest', 'latest'],
    items: [
      { label: 'Amazon', value: '1994' },
      { label: 'Google', value: '1998' },
      { label: 'Facebook', value: '2004' },
      { label: 'YouTube', value: '2005' },
      { label: 'Twitter', value: '2006' },
    ],
  },
  {
    prompt: 'Rivers by length',
    axis: ['longest', 'shortest'],
    items: [
      { label: 'Nile', value: '6,650 km' },
      { label: 'Yangtze', value: '6,300 km' },
      { label: 'Mississippi', value: '3,730 km' },
      { label: 'Danube', value: '2,850 km' },
      { label: 'Thames', value: '346 km' },
    ],
  },
  {
    prompt: 'Famous towers by height',
    axis: ['tallest', 'shortest'],
    items: [
      { label: 'Eiffel Tower', value: '330 m' },
      { label: 'Big Ben tower', value: '96 m' },
      { label: 'Statue of Liberty', value: '93 m' },
      { label: 'Leaning Tower of Pisa', value: '56 m' },
      { label: 'Christ the Redeemer', value: '38 m' },
    ],
  },
  {
    prompt: 'Creatures by lifespan',
    axis: ['longest', 'shortest'],
    items: [
      { label: 'Greenland shark', value: '~270 years' },
      { label: 'Giant tortoise', value: '~150 years' },
      { label: 'Human', value: '~73 years' },
      { label: 'Dog', value: '~12 years' },
      { label: 'Housefly', value: '~4 weeks' },
    ],
  },
];
