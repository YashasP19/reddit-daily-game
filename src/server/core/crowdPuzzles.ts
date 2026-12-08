export type CrowdPuzzle = {
  prompt: string;
  axis: [string, string];
  /**
   * Items in the editorial "provisional" order (most loved first).
   * Shown as the community ranking, clearly labelled, until enough real votes exist.
   */
  items: string[];
};

const axis: [string, string] = ['most loved', 'least loved'];

export const CROWD_PUZZLES: CrowdPuzzle[] = [
  { prompt: 'Pizza toppings', axis, items: ['Pepperoni', 'Extra cheese', 'Mushrooms', 'Pineapple', 'Anchovies'] },
  { prompt: 'Breakfast foods', axis, items: ['Pancakes', 'Bacon', 'Scrambled eggs', 'Cereal', 'Oatmeal'] },
  { prompt: 'Pets', axis, items: ['Dog', 'Cat', 'Rabbit', 'Parrot', 'Goldfish'] },
  { prompt: 'Ice cream flavors', axis, items: ['Chocolate', 'Cookie dough', 'Vanilla', 'Strawberry', 'Mint chip'] },
  { prompt: 'Weather', axis, items: ['Sunny day', 'Snowfall', 'Light rain', 'Thunderstorm', 'Fog'] },
  { prompt: 'Ways to spend a Sunday', axis, items: ['Nap', 'Video games', 'Hike', 'Meal prep', 'Cleaning'] },
  { prompt: 'Potato dishes', axis, items: ['Fries', 'Mashed potatoes', 'Hash browns', 'Baked potato', 'Potato salad'] },
  { prompt: 'Sandwiches', axis, items: ['Grilled cheese', 'BLT', 'Club', 'Tuna melt', 'Egg salad'] },
  { prompt: 'Board games', axis, items: ['Catan', 'Ticket to Ride', 'Codenames', 'Monopoly', 'Risk'] },
  { prompt: 'Hot drinks', axis, items: ['Coffee', 'Hot chocolate', 'Chai', 'Green tea', 'Black tea'] },
  { prompt: 'Candy', axis, items: ['Chocolate bar', 'Gummy bears', 'Sour worms', 'Licorice', 'Candy corn'] },
  { prompt: 'Pasta', axis, items: ['Lasagna', 'Spaghetti', 'Mac and cheese', 'Ravioli', 'Penne'] },
];
