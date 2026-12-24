// The small picture beside a food that has no photo of its own.
// Rule: a food gets an emoji only when the emoji shows that food (or its kind, like a curry bowl or a cup).
// Anything else gets the plain plate, never another food's picture (tea once showed an apple this way).
// Pure: no DOM, so the phone app can reuse it.

// Category chips on the food screen (a category, not a single food, so a typical picture is fine there)
export const FOOD_GROUP_ICON = {
  'South Indian breakfast': '🥞', 'North Indian breakfast': '🫓', 'Breakfast and cereals': '🥣', 'Rice dishes': '🍚', Breads: '🍞',
  'Dals and curries': '🍛', 'Chicken, meat, fish': '🍗', Eggs: '🥚', 'Dairy and protein': '🥛', Vegetables: '🥦', Fruit: '🍎',
  'Nuts and seeds': '🥜', Snacks: '🥨', Sweets: '🍮', Drinks: '🥤', Extras: '🧂', 'Soups, salads and bowls': '🥣', Supplements: '💊',
  'My foods': '⭐', 'More foods': '🍽️',
};

// A food with no word match falls back to its group only where the group's picture fits every food in it.
// Fruit (an apple), Vegetables (broccoli), Snacks (a pretzel) and Sweets (a pudding) don't, so they get the plate.
const GROUP_FALLBACK_OK = new Set(['Rice dishes', 'Dals and curries', 'Eggs', 'Dairy and protein', 'Drinks', 'Soups, salads and bowls', 'Supplements', 'My foods', 'Breakfast and cereals']);
export const PLATE = '🍽️';

// Checked in order, first match wins. Specific names come before general ones (pineapple before apple).
export const FOOD_ICON_WORDS = [
  [/\b(custard|sugar|wood|rose|star|cashew) apple\b|sitaphal|seethaphal|sharifa|\bbael\b/i, PLATE],
  [/gulab jamun|rasgulla|rasmalai|jalebi|laddu|ladoo|barfi|mithai|peda|sandesh/i, '🍬'],
  [/chutney|pickle|achar|\bjam\b|marmalade/i, '🫙'],
  [/pineapple|ananas/i, '🍍'],
  [/\bapples?\b|\bseb\b/i, '🍎'],
  [/\bpears?\b|nashpati/i, '🍐'],
  [/banana|plantain|\bkela\b/i, '🍌'],
  [/watermelon|tarbooj/i, '🍉'],
  [/muskmelon|cantaloupe|honeydew|\bmelon\b|kharbuja/i, '🍈'],
  [/mango|\baam\b/i, '🥭'],
  [/orange|mosambi|tangerine|mandarin|clementine|santra/i, '🍊'],
  [/grape|raisin|kishmish/i, '🍇'],
  [/strawberr/i, '🍓'],
  [/blueberr|blackberr|jamun/i, '🫐'],
  [/\bplums?\b|aloo bukhara|prune/i, PLATE],
  [/cherr/i, '🍒'],
  [/peach|apricot|nectarine/i, '🍑'],
  [/kiwi/i, '🥝'],
  [/avocado/i, '🥑'],
  [/olive/i, '🫒'],
  [/fish|prawn|shrimp|salmon|tuna|sardine|mackerel|crab|lobster|squid|seafood/i, '🐟'],
  [/mutton|lamb|goat|keema|beef|steak|pork|\bham\b|bacon|sausage/i, '🍖'],
  [/chicken|turkey/i, '🍗'],
  [/\beggs?\b|omelet|bhurji|\banda\b/i, '🥚'],
  [/paneer|cheese|tofu/i, '🧀'],
  [/coffee|espresso|\blatte\b|cappuccino/i, '☕'],
  [/\btea\b|\bchai\b|green tea/i, '🍵'],
  [/juice|smoothie/i, '🧃'],
  [/wine/i, '🍷'],
  [/beer|whisky|whiskey|vodka|\brum\b|\bgin\b|alcohol|cocktail/i, '🍺'],
  [/curd|yogh?urt|\blassi\b|buttermilk|chaas|raita|\bdahi\b/i, '🥛'],
  [/milk|whey|shake/i, '🥛'],
  [/peanut|almond|cashew|walnut|pistachio|hazelnut|\bnuts?\b|badam/i, '🥜'],
  [/honey/i, '🍯'],
  [/butter\b(?! chicken)|\bghee\b/i, '🧈'],
  [/biryani|\brice\b|pulao|pilaf|khichdi|risotto/i, '🍚'],
  [/noodle|ramen|chow ?mein|maggi|\bpho\b/i, '🍜'],
  [/pasta|spaghetti|macaroni|lasagn|penne/i, '🍝'],
  [/pizza/i, '🍕'],
  [/burger/i, '🍔'],
  [/hot ?dog/i, '🌭'],
  [/taco|burrito|wrap|frankie|shawarma|kathi roll/i, '🌯'],
  [/sushi/i, '🍣'],
  [/roti|chapati|phulka|paratha|naan|puri|poori|bhatura|kulcha|tortilla/i, '🫓'],
  [/croissant/i, '🥐'],
  [/bread|toast|sandwich|\bpav\b|\bbun\b|bagel/i, '🍞'],
  [/pancake|waffle|dosa|uttapam|pesarattu|appam|chilla|cheela/i, '🥞'],
  [/oats|oatmeal|porridge|muesli|cornflakes|cereal|granola|poha|upma|pongal|daliya/i, '🥣'],
  [/salad/i, '🥗'],
  [/soup|rasam|sambar|stew|broth/i, '🍲'],
  [/curry|\bdal\b|daal|rajma|chole|chana masala|korma|masala\b/i, '🍛'],
  [/chocolate|cocoa/i, '🍫'],
  [/cake|pastry|muffin|brownie/i, '🍰'],
  [/ice ?cream|kulfi|gelato/i, '🍨'],
  [/fries|chips|crisps/i, '🍟'],
  [/popcorn/i, '🍿'],
  [/samosa|momo|dumpling|gyoza/i, '🥟'],
  [/biscuit|cookie/i, '🍪'],
  [/donut|doughnut/i, '🍩'],
  [/\bpie\b/i, '🥧'],
  [/idli|mudde|puttu|idiyappam|dhokla/i, '🍙'],
  [/vada|bonda|kachori|pakora|bhajji|bhaji|falafel/i, '🧆'],
  [/halwa|kheer|payasam|pudding|custard/i, '🍮'],
  [/candy|toffee|\bsweets\b/i, '🍬'],
  [/\bcorn\b|bhutta|maize/i, '🌽'],
  [/sweet potato|shakarkand/i, '🍠'],
  [/potato|\baloo\b/i, '🥔'],
  [/carrot|gajar/i, '🥕'],
  [/broccoli/i, '🥦'],
  [/cucumber|kheera/i, '🥒'],
  [/mushroom/i, '🍄'],
  [/onion|pyaz/i, '🧅'],
  [/garlic|lahsun/i, '🧄'],
  [/capsicum|bell pepper|chilli|chili/i, '🫑'],
  [/brinjal|eggplant|aubergine|baingan/i, '🍆'],
  [/spinach|palak|lettuce|cabbage|\bkale\b|\bmethi\b|\bgreens\b/i, '🥬'],
  [/lemon|\blimes?\b|nimbu/i, '🍋'],
  [/coconut|nariyal/i, '🥥'],
  [/tomato|tamatar/i, '🍅'],
  [/\bsalt\b/i, '🧂'],
];

// food: { name, grp, alias }. Returns an emoji string.
export function foodIconOf(food) {
  if (!food) return PLATE;
  const name = String(food.name || '');
  for (const [re, ic] of FOOD_ICON_WORDS) if (re.test(name)) return ic;
  const g = food.grp;
  return GROUP_FALLBACK_OK.has(g) && FOOD_GROUP_ICON[g] ? FOOD_GROUP_ICON[g] : PLATE;
}
