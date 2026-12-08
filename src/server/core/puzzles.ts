export type Puzzle = {
  prompt: string;
  axis: [string, string];
  /** Items already in the CORRECT order (first = top of the ranking). */
  items: { label: string; value: string }[];
};

export const PUZZLES: Puzzle[] = [
  {
    prompt: 'Landmarks by height',
    axis: ['tallest', 'shortest'],
    items: [
      { label: 'Burj Khalifa', value: '828 m' },
      { label: 'Eiffel Tower', value: '330 m' },
      { label: 'Statue of Liberty', value: '93 m' },
      { label: 'Leaning Tower of Pisa', value: '56 m' },
      { label: 'Great Sphinx', value: '20 m' },
    ],
  },
  {
    prompt: 'Wonders by age',
    axis: ['oldest', 'newest'],
    items: [
      { label: 'Stonehenge', value: 'c. 3000 BCE' },
      { label: 'Great Pyramid', value: 'c. 2560 BCE' },
      { label: 'Parthenon', value: '432 BCE' },
      { label: 'Colosseum', value: '80 CE' },
      { label: 'Taj Mahal', value: '1653' },
    ],
  },
  {
    prompt: 'Animals by body weight',
    axis: ['heaviest', 'lightest'],
    items: [
      { label: 'Blue whale', value: '150,000 kg' },
      { label: 'African elephant', value: '6,000 kg' },
      { label: 'Hippo', value: '1,500 kg' },
      { label: 'Grizzly bear', value: '400 kg' },
      { label: 'House cat', value: '4 kg' },
    ],
  },
  {
    prompt: 'Top speeds',
    axis: ['fastest', 'slowest'],
    items: [
      { label: 'Peregrine falcon (diving)', value: '390 km/h' },
      { label: 'Cheetah', value: '110 km/h' },
      { label: 'Racehorse', value: '70 km/h' },
      { label: 'Usain Bolt', value: '44 km/h' },
      { label: 'Garden snail', value: '0.05 km/h' },
    ],
  },
  {
    prompt: 'Countries by land area',
    axis: ['biggest', 'smallest'],
    items: [
      { label: 'Russia', value: '17.1 M km²' },
      { label: 'Canada', value: '10.0 M km²' },
      { label: 'Brazil', value: '8.5 M km²' },
      { label: 'India', value: '3.3 M km²' },
      { label: 'France', value: '0.55 M km²' },
    ],
  },
  {
    prompt: 'Planets by average temperature',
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
    prompt: 'Planets by diameter',
    axis: ['widest', 'narrowest'],
    items: [
      { label: 'Jupiter', value: '139,820 km' },
      { label: 'Saturn', value: '116,460 km' },
      { label: 'Neptune', value: '49,244 km' },
      { label: 'Earth', value: '12,742 km' },
      { label: 'Mars', value: '6,779 km' },
    ],
  },
  {
    prompt: 'Rivers by length',
    axis: ['longest', 'shortest'],
    items: [
      { label: 'Nile', value: '6,650 km' },
      { label: 'Yangtze', value: '6,300 km' },
      { label: 'Danube', value: '2,850 km' },
      { label: 'Rhine', value: '1,230 km' },
      { label: 'Thames', value: '346 km' },
    ],
  },
  {
    prompt: 'Peaks by elevation',
    axis: ['highest', 'lowest'],
    items: [
      { label: 'Mount Everest', value: '8,849 m' },
      { label: 'K2', value: '8,611 m' },
      { label: 'Kilimanjaro', value: '5,895 m' },
      { label: 'Mont Blanc', value: '4,806 m' },
      { label: 'Ben Nevis', value: '1,345 m' },
    ],
  },
  {
    prompt: 'Films by release year',
    axis: ['oldest', 'newest'],
    items: [
      { label: 'The Wizard of Oz', value: '1939' },
      { label: 'Star Wars', value: '1977' },
      { label: 'Jurassic Park', value: '1993' },
      { label: 'Toy Story', value: '1995' },
      { label: 'Avatar', value: '2009' },
    ],
  },
  {
    prompt: 'Inventions by date',
    axis: ['earliest', 'latest'],
    items: [
      { label: 'Printing press', value: 'c. 1440' },
      { label: 'Steam engine (Watt)', value: '1769' },
      { label: 'Telephone', value: '1876' },
      { label: 'Airplane', value: '1903' },
      { label: 'World Wide Web', value: '1989' },
    ],
  },
  {
    prompt: 'Foods by calories',
    axis: ['most', 'fewest'],
    items: [
      { label: 'Olive oil', value: '884 kcal / 100 g' },
      { label: 'Butter', value: '717 kcal / 100 g' },
      { label: 'Cheddar', value: '403 kcal / 100 g' },
      { label: 'Cooked white rice', value: '130 kcal / 100 g' },
      { label: 'Watermelon', value: '30 kcal / 100 g' },
    ],
  },
  {
    prompt: 'Places by depth',
    axis: ['deepest', 'shallowest'],
    items: [
      { label: 'Mariana Trench', value: '10,935 m' },
      { label: 'Grand Canyon', value: '1,857 m' },
      { label: 'Lake Tahoe', value: '501 m' },
      { label: 'Loch Ness', value: '230 m' },
      { label: 'Olympic pool', value: '2 m' },
    ],
  },
  {
    prompt: 'Ways to travel by top speed',
    axis: ['fastest', 'slowest'],
    items: [
      { label: 'Space Shuttle in orbit', value: '28,000 km/h' },
      { label: 'Concorde', value: '2,179 km/h' },
      { label: 'Boeing 747', value: '920 km/h' },
      { label: 'Shinkansen', value: '320 km/h' },
      { label: 'Racing cyclist', value: '60 km/h' },
    ],
  },
  {
    prompt: 'Elements by atomic number',
    axis: ['lowest', 'highest'],
    items: [
      { label: 'Hydrogen', value: '1' },
      { label: 'Carbon', value: '6' },
      { label: 'Oxygen', value: '8' },
      { label: 'Iron', value: '26' },
      { label: 'Gold', value: '79' },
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
  {
    prompt: 'Countries by population',
    axis: ['most people', 'fewest'],
    items: [
      { label: 'India', value: '1.43 B' },
      { label: 'United States', value: '335 M' },
      { label: 'Brazil', value: '212 M' },
      { label: 'Japan', value: '124 M' },
      { label: 'Australia', value: '26 M' },
    ],
  },
];
