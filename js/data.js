// ============================================================
// THE MENU: edit this file to change items, photos, prices and details.
//
//  * prices: each item says how it is sold (see "Sizes" below).
//    A price of null shows just "$" (price not set yet).
//  * image: a file inside the "images" folder, or '' for no photo. Use each photo once.
//    Replace the file with
//    your own photo (same name) or change the name here.
//  * note: the short line under a size, e.g. "Serves 10 people".
//  * diet: which dietary labels the item can carry. Please check each
//    one carefully before the site goes live.
//  * includes: the "What's included" list on the item page.
// ============================================================

// Sizes. "group" sizes show in Catering; "single" sizes show in Signature Lunch.
function size(name, note, price, kind, min) {
  return { name: name, note: note, price: price, kind: kind || 'group', min: min || 1 };
}
// Sold one at a time, in both Catering and Signature Lunch.
function each(price) { return [size('Each', 'Price for one', price), size('Each', 'Price for one', price, 'single')]; }
function bottle(price) { return [size('Bottle', 'Price per bottle', price), size('Bottle', 'Price per bottle', price, 'single')]; }
function perPerson(price, min) { return [size('Per person', min ? 'Price per person (minimum ' + min + ' persons required)' : 'Price per person', price, 'group', min)]; }
function one(name, note, price, min) { return [size(name, note, price, 'group', min)]; }
const SALAD = [
  size('Individual container', 'Serves 1 person', 5.99),
  size('Salad bowl for 10', 'Serves 10 people', 59.90),
  size('Salad bowl for 15', 'Serves 15 people', 89.99),
  size('Salad bowl for 20', 'Serves 20 people', 115.99),
  size('Individual container', 'Serves 1 person', 5.99, 'single')
];
const PASTA = one('Tray', 'Serves 10 people', 99.99);

// Things the guest picks for an item, at no extra charge (paid extras go in ADDONS). "max" is how many they may tick.
const PIZZA_CHOICES = [
  // "one: true" means the guest picks exactly one; the first is picked to begin with
  { title: 'Choose your pizza', label: 'Pizza', one: true, options: [
    { name: 'Make your own', desc: 'Pick up to 3 toppings below', size: 1 },
    { name: 'Cheese', desc: 'Tomato sauce and mozzarella', size: 0 },
    { name: 'Asiago Chicken', desc: 'Grilled chicken, asiago, mozzarella and red onions', size: 1 },
    { name: 'Chicken & Mushroom', desc: 'Grilled chicken, mushrooms and mozzarella', size: 1 },
    { name: 'Pepperoni', desc: 'Pepperoni and mozzarella', size: 0 },
    { name: 'Margherita', desc: 'Tomato, mozzarella and fresh basil', size: 1 },
    { name: 'Meat Lovers', desc: 'Pepperoni, Italian sausage, bacon and ham', size: 1 },
    { name: 'Vegetarian', desc: 'Mushrooms, green peppers, red onions, black olives and tomatoes', size: 1 },
    { name: 'BBQ Chicken', desc: 'Grilled chicken, BBQ sauce, red onions and mozzarella', size: 1 },
    { name: 'Hawaiian', desc: 'Ham, pineapple and mozzarella', size: 1 }
  ] },
  { title: 'Choose your toppings', hint: 'up to 3', label: 'Toppings', max: 3, onlyFor: 'Make your own',
    options: ['Pepperoni', 'Grilled chicken', 'Mushrooms', 'Green peppers', 'Red peppers', 'Red onions', 'Italian sausage', 'Bacon', 'Black olives', 'Ham', 'Pineapple', 'Extra cheese'] }
];

// Pizza prices. In PIZZA_CHOICES, "size" says which of these each pizza uses (0 = first).
const PIZZA = [
  size('18-inch', 'One 18-inch pizza', 40),
  size('18-inch specialty', 'One 18-inch pizza', 44)
];

// Dietary labels (used for the filters and the little badges).
const DIETS = {
  'vegan': 'Vegan',
  'vegetarian': 'Vegetarian',
  'gluten-free': 'Gluten-free',
  'dairy-free': 'Dairy-free',
  'nut-free': 'Nut-free'
};
const ALLERGEN_NOTE = 'Our food is prepared in a kitchen that also handles common allergens such as gluten, dairy, eggs, nuts, sesame, fish and shellfish. Please tell us about any allergy when you order and we will take extra care. We cannot guarantee that any item is completely free of an allergen.';

// Extras guests can add to an order.
const ADDONS = {
  chicken:   { name: 'Add grilled chicken',         price: 3.99, perPerson: true },
  salmonadd: { name: 'Add grilled salmon',          price: 8.99, perPerson: true },
  cheddar:   { name: 'Cheddar dipping sauce',       price: 1.99 },
  garlicdip: { name: 'Creamy garlic dipping sauce', price: 1.99 },
  dressing:  { name: 'Extra dressing on the side',  price: 19.99 },
  cutlery:   { name: 'Plates, cutlery and napkins (free)', price: 0 }
};

// Main sections of the shop.
const CATEGORIES = [
  { id: 'breakfast',  name: 'Breakfast',          image: 'brunch.jpg',      blurb: 'Omelette croissants, wraps, bagels and fresh-baked pastries, for mornings begun beautifully.',
    oneList: true, // show everything together, without smaller headings
    groups: [['sandwiches', 'Breakfast Sandwiches and Wraps'], ['bakery', 'Bagels and Pastries']] },
  { id: 'salads',     name: 'Salads',             image: 'sal-rainbow.jpg', blurb: 'Fresh salads in individual containers, or in bowls for 10, 15 or 20 people.',
    groups: [['classic', 'Classic Salads'], ['signature', 'Signature Salads']] },
  { id: 'sandwiches', name: 'Sandwiches & Wraps', image: 'sandwiches.jpg',  blurb: 'Generously filled sandwiches and wraps for graceful desk-side dining.',
    groups: [['sand', 'Sandwiches'], ['wraps', 'Wraps']] },
  { id: 'platters',   name: 'Platters',           image: 'platters.jpg',    blurb: 'Cheese, charcuterie and fruit, arranged with care for meetings and celebrations.',
    groups: [['cheese', 'Cheese, Charcuterie and Fruit']] },
  { id: 'hot',        name: 'Hot Food',           image: 'item-salmon-v3.jpg', blurb: 'Pizza, wings, burgers and fries, grilled salmon, pasta trays, and Italian, French and Mediterranean dishes.',
    oneList: true,
    groups: [['party', 'Pizza, Wings, Burgers and Fries'], ['mains', 'Salmon'], ['pasta', 'Pasta Trays'], ['italian', 'Italian'], ['french', 'French'], ['med', 'Mediterranean']] },
  { id: 'drinks',     name: 'Drinks',             image: 'colddrinks.jpg',  blurb: 'Coffee, tea, juice, water, pop and basil lemonade.',
    groups: [['hotd', 'Hot Drinks'], ['cold', 'Cold Drinks']] }
];

// Every item. An item with a "single" size is also in the Signature Lunch shop.
function item(id, name, cat, group, image, desc, opts) {
  var diet = opts.diet || [];
  return {
    id: id, name: name, cat: cat, group: group, image: image ? 'images/' + image : '', desc: desc,
    lunch: cat === 'drinks' || opts.sizes.some(function (s) { return s.kind === 'single'; }), // every drink shows on both menus
    sizes: opts.sizes,
    addons: opts.addons || [],
    diet: diet, tags: diet.map(function (d) { return DIETS[d]; }),
    choices: opts.choices || [], includes: opts.includes || [], popular: !!opts.popular
  };
}

const ITEMS = [
  // ---- Breakfast ----
  item('egg-salad-wrap', 'Egg Salad Wrap', 'breakfast', 'sandwiches', 'item-egg-salad-wrap.jpg', 'Creamy egg salad rolled in a soft wrap.', { sizes: each(9.99), diet: ['vegetarian'], addons: ['cutlery'] }),
  item('ham-muffin', 'Ham English Muffin', 'breakfast', 'sandwiches', 'item-ham-muffin.jpg', 'Ham on a toasted English muffin.', { sizes: each(7.99), addons: ['cutlery'] }),
  item('ham-cheese-croissant', 'Ham & Cheese Omelette Croissant', 'breakfast', 'sandwiches', 'item-ham-cheese-croissant-v3.jpg', 'Ham and cheese omelette on a butter croissant.', { sizes: each(9.99), popular: true, addons: ['cutlery'] }),
  item('bacon-cheese-croissant', 'Bacon & Cheese Omelette Croissant', 'breakfast', 'sandwiches', 'item-bacon-cheese-croissant-v3.jpg', 'Bacon and cheese omelette on a butter croissant.', { sizes: each(9.99), addons: ['cutlery'] }),
  item('spinach-croissant', 'Spinach Omelette Croissant', 'breakfast', 'sandwiches', 'item-spinach-croissant-v2.jpg', 'Spinach omelette on a butter croissant.', { sizes: each(9.99), diet: ['vegetarian'], addons: ['cutlery'] }),
  item('cheese-croissant', 'Cheese Omelette Croissant', 'breakfast', 'sandwiches', 'item-cheese-croissant-v2.jpg', 'Cheese omelette on a butter croissant.', { sizes: each(9.99), diet: ['vegetarian'], addons: ['cutlery'] }),
  item('salmon-danish', 'Smoked Salmon Multigrain Danish', 'breakfast', 'sandwiches', 'item-salmon-danish.jpg', 'Smoked salmon on a multigrain danish.', { sizes: each(11.99), addons: ['cutlery'] }),
  item('bagel-box', 'Assorted Bagels', 'breakfast', 'bakery', 'bagels.jpg', 'Assorted bagels with butter, cream cheese and jam on the side.', { sizes: perPerson(4.99, 10), diet: ['vegetarian'], popular: true, addons: ['cutlery'], includes: ['Assorted bagels', 'Butter, cream cheese and jam on the side'] }),
  item('pastry-box', 'Assorted Fresh-Baked Pastries', 'breakfast', 'bakery', 'item-pastries-v3.jpg', 'Croissants, raisin and cinnamon roll danishes, and savoury bistro muffins.', { sizes: perPerson(4.99, 10), popular: true, addons: ['cutlery'], includes: ['Croissants', 'Raisin and cinnamon roll danishes', 'Savoury bistro muffins'] }),
  item('parfait', 'Yogurt Parfait', 'breakfast', 'bakery', 'item-parfait.jpg', 'Berries at the bottom, topped with yogurt and granola, in a clear cup.', { sizes: perPerson(5.49, 5), diet: ['vegetarian'], addons: ['cutlery'] }),
  item('fruit-cup', 'Fruit Cup', 'breakfast', 'bakery', 'item-fruit-cup.jpg', 'Fresh fruit in a clear cup.', { sizes: perPerson(5.49, 5), diet: ['vegan', 'gluten-free', 'dairy-free'], addons: ['cutlery'] }),

  // ---- Salads (individual container, or a bowl for 10, 15 or 20) ----
  item('caesar', 'Classic Caesar Salad', 'salads', 'classic', 'sal-caesar.jpg', 'Crisp romaine, crunchy croutons, parmesan and creamy dressing.', { sizes: SALAD, popular: true, addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('greek', 'Mediterranean Greek Salad', 'salads', 'classic', 'sal-greek.jpg', 'Feta, olives, cucumber, tomato and red onion with oregano dressing.', { sizes: SALAD, diet: ['vegetarian', 'gluten-free'], popular: true, addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('garden', 'Garden Harvest Salad', 'salads', 'classic', 'sal-garden.jpg', 'Mixed greens with colourful vegetables and a light vinaigrette.', { sizes: SALAD, diet: ['vegan', 'gluten-free', 'dairy-free', 'nut-free'], addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('kale-beet', 'Kale, Beet & Roasted Walnut Salad', 'salads', 'signature', 'sal-kale-beet-walnut.jpg', 'Kale with beets and roasted walnuts.', { sizes: SALAD, popular: true, addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('beet-goat', 'Beet, Arugula & Goat Cheese Salad', 'salads', 'signature', 'sal-beet-goat.jpg', 'Beets and arugula with goat cheese.', { sizes: SALAD, diet: ['vegetarian'], addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('lentil-salad', 'Lentil Salad', 'salads', 'signature', 'sal-lentil.jpg', 'A hearty lentil salad.', { sizes: SALAD, addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('kale-tomato', 'Kale Tomato Salad', 'salads', 'signature', 'sal-kale-tomato-v2.jpg', 'Kale, cherry tomatoes and sunflower seeds.', { sizes: SALAD, addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('pasta-pesto-salad', 'Pasta, Kale & Pesto Salad', 'salads', 'signature', 'sal-grain.jpg', 'Pasta tossed with kale and pesto.', { sizes: SALAD, addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('coleslaw', 'Coleslaw Salad', 'salads', 'signature', 'item-coleslaw.jpg', 'Crisp, creamy coleslaw.', { sizes: SALAD, addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),
  item('potato-egg', 'Potato & Egg Salad', 'salads', 'signature', 'item-potato-egg.jpg', 'A hearty potato and egg salad.', { sizes: SALAD, addons: ['chicken', 'salmonadd', 'dressing', 'cutlery'] }),

  // ---- Sandwiches and wraps ----
  item('chicken-pesto', 'Chicken Pesto Sandwich', 'sandwiches', 'sand', 'item-chicken-pesto.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), popular: true, addons: ['cutlery'] }),
  item('spicy-chicken', 'Spicy Chicken Sandwich', 'sandwiches', 'sand', 'item-spicy-chicken-v2.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('ham-brie', 'Ham & Brie Sandwich', 'sandwiches', 'sand', 'item-ham-brie.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('turkey-swiss', 'Turkey & Swiss Sandwich', 'sandwiches', 'sand', 'item-turkey-swiss-v2.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('chicken-avocado', 'Chicken & Avocado Sandwich', 'sandwiches', 'sand', 'item-chicken-avocado-v4.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), popular: true, addons: ['cutlery'] }),
  item('chicken-bacon', 'Chicken & Bacon Sandwich', 'sandwiches', 'sand', 'item-chicken-bacon-v2.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('tuna-salad-sandwich', 'Tuna Salad Sandwich', 'sandwiches', 'sand', 'item-tuna-v2.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('beef-pepper', 'Roast Beef & Mushroom Grilled Cheese Sandwich', 'sandwiches', 'sand', 'item-beef-mushroom.jpg', 'Roast beef, mushrooms and melted cheese, grilled.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('chicken-grilled-cheese', 'Chicken Breast & Pickled Red Onion Grilled Cheese', 'sandwiches', 'sand', 'item-chicken-grilled-cheese.jpg', 'Chicken breast, pickled red onion and melted cheese, grilled.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('tomato-bocconcini', 'Tomato Bocconcini Sandwich', 'sandwiches', 'sand', 'item-tomato-bocconcini-v2.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), diet: ['vegetarian'], addons: ['cutlery'] }),
  item('asian-chicken', 'Cajun Chicken Sandwich', 'sandwiches', 'sand', 'item-cajun-chicken-v3.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('chicken-salad-wrap', 'Chicken Salad Wrap', 'sandwiches', 'wraps', 'item-chicken-salad-wrap.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('chicken-caesar-wrap', 'Chicken Caesar Wrap', 'sandwiches', 'wraps', 'wraps.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), popular: true, addons: ['cutlery'] }),
  item('chicken-avocado-wrap', 'Chicken & Avocado Wrap', 'sandwiches', 'wraps', 'item-chicken-avocado-v3.jpg', 'Freshly prepared and ready to enjoy.', { sizes: each(13.99), addons: ['cutlery'] }),
  item('gf-veg-wrap', 'Gluten-Free Grilled Vegetable Wrap', 'sandwiches', 'wraps', 'item-gf-veg-wrap.jpg', 'Grilled vegetables in a gluten-free, dairy-free wrap.', { sizes: each(13.99), diet: ['vegetarian', 'gluten-free', 'dairy-free'], addons: ['cutlery'] }),

  // ---- Hot food ----
  item('salmon', 'Grilled Salmon & Vegetables', 'hot', 'mains', 'item-salmon-v3.jpg', 'Grilled salmon served with vegetables.', { sizes: perPerson(19.99), popular: true, addons: ['cutlery'], includes: ['Grilled salmon', 'Vegetables'] }),
  item('pasta-meatball', 'Spaghetti & Meatballs', 'hot', 'pasta', 'item-pasta-meatball-v2.jpg', 'A tray of spaghetti and meatballs that serves 10 people.', { sizes: PASTA, addons: ['cutlery'] }),
  item('pasta-ravioli', 'Ravioli', 'hot', 'pasta', 'item-pasta-ravioli-v3.jpg', 'A tray of ravioli that serves 10 people.', { sizes: PASTA, addons: ['cutlery'] }),
  item('pasta-tortellini', 'Tortellini', 'hot', 'pasta', 'item-pasta-tortellini.jpg', 'A tray of tortellini that serves 10 people.', { sizes: PASTA, addons: ['cutlery'] }),
  item('lasagna', 'Lasagna', 'hot', 'pasta', 'lasagna.jpg', 'A tray of lasagna that serves 10 people.', { sizes: PASTA, popular: true, addons: ['cutlery'] }),
  item('mac-cheese', 'Mac & Cheese', 'hot', 'pasta', 'item-mac-cheese.jpg', 'A tray of mac and cheese that serves 10 people.', { sizes: PASTA, diet: ['vegetarian'], addons: ['cutlery'] }),
  item('chicken-parm', 'Chicken Parmigiana', 'hot', 'italian', 'item-chicken-parm.jpg', 'A tray of breaded chicken baked with tomato sauce and cheese. Serves 10 people.', { sizes: one('Tray', 'Serves 10 people', 199.90), addons: ['cutlery'] }),
  item('quiche', 'Quiche', 'hot', 'french', 'item-quiche-v3.jpg', 'Quiche for 10 people.', { sizes: one('Tray', 'Serves 10 people', 99.99), addons: ['cutlery'] }),
  item('falafel', 'Falafel Platter', 'hot', 'med', 'item-falafel.jpg', 'A platter of falafel with sides. Serves 10 people.', { sizes: one('Tray', 'Serves 10 people', 94.99), addons: ['cutlery'] }),
  item('pizza', '18-Inch Party Pizza', 'hot', 'party', 'pizza.jpg', 'An 18-inch pizza. Choose one of our favourites, or make your own with up to 3 toppings.', { sizes: PIZZA, choices: PIZZA_CHOICES, popular: true, addons: ['cheddar', 'garlicdip', 'cutlery'] }),
  item('wings', 'Tray of Wings', 'hot', 'party', 'wings.jpg', 'A tray of wings that serves 10 people.', { sizes: one('Tray', 'Serves 10 people', 99.99), popular: true, addons: ['cutlery'] }),
  item('burgers', 'Burgers & Fries', 'hot', 'party', 'burgers.jpg', 'Juicy burgers with all the toppings, served with fries.', { sizes: perPerson(14.99), popular: true, addons: ['cutlery'], includes: ['Burgers with toppings', 'Fries'] }),

  // ---- Platters ----
  item('cheese', 'Fine Cheese Platter', 'platters', 'cheese', 'cheese.jpg', 'A selection of fine cheeses, beautifully arranged.', { sizes: perPerson(6.99, 10), popular: true, addons: ['cutlery'] }),
  item('charcuterie', 'Cheese & Charcuterie Board', 'platters', 'cheese', 'charcuterie.jpg', 'Cheeses and cured meats on a board.', { sizes: perPerson(7.99, 10), popular: true, addons: ['cutlery'] }),
  item('cheese-fruit', 'Cheese & Fruit Platter', 'platters', 'cheese', 'cheese-fruit.jpg', 'Cheeses with fresh fruit.', { sizes: perPerson(7.99, 10), diet: ['vegetarian'], addons: ['cutlery'] }),
  item('fruit-p', 'Fruit Platter', 'platters', 'cheese', 'fruit.jpg', 'Fresh fruit, cut and arranged.', { sizes: perPerson(6.49, 10), diet: ['vegan', 'gluten-free', 'dairy-free', 'nut-free'], popular: true, addons: ['cutlery'] }),

  // ---- Drinks ----
  item('coffee-carafe', 'Carafe of Coffee', 'drinks', 'hotd', 'hotdrinks.jpg', 'A carafe of fresh coffee.', { sizes: one('Carafe', '', 25.99), addons: [] }),
  item('tea-carafe', 'Carafe of Tea', 'drinks', 'hotd', 'item-tea-carafe.jpg', 'A carafe of tea.', { sizes: one('Carafe', '', 27.99), addons: [] }),
  item('coffee-thermos', 'Catering Coffee Thermos', 'drinks', 'hotd', 'item-coffee-thermos.jpg', 'Coffee in a catering thermos for groups of 20 or more.', { sizes: one('Per person', 'Minimum 20 people', 3.50, 20), addons: [] }),
  item('juice', 'Simply Juice Bottles (355 mL)', 'drinks', 'cold', 'item-juice-bottle-v2.jpg', 'Simply juice in a 355 mL bottle.', { sizes: bottle(4.49), addons: [] }),
  item('water', 'Bottled Water', 'drinks', 'cold', 'item-water-v2.jpg', 'Water by the bottle.', { sizes: bottle(2.49), addons: [] }),
  item('pop', 'Bottled Pop', 'drinks', 'cold', 'item-pop-v3.jpg', 'Pop by the bottle.', { sizes: bottle(2.69), addons: [] }),
  item('lemonade', 'Basil Lemonade', 'drinks', 'cold', 'item-basil-lemonade.jpg', 'Fresh basil lemonade in a carafe that serves 8 people.', { sizes: one('Carafe', 'Serves 8 people, $4.50 per person', 36), addons: [] })
];

const CATALOG = { categories: CATEGORIES, items: ITEMS, addons: ADDONS, diets: DIETS, allergenNote: ALLERGEN_NOTE };
