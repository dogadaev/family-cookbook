(function (root, factory) {
  const data = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.FCData = data;
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    recipes: [
      {
        id: 'borscht',
        name: 'Borscht',
        category: 'Soups',
        image: 'img/borscht.jpg',
        description: 'The family classic: beetroot soup with beef, cabbage and a spoon of sour cream.',
        servings: 6,
        timeMinutes: 90,
        ingredients: [
          { name: 'Beef', quantity: 500, unit: 'g' },
          { name: 'Beetroot', quantity: 2, unit: 'pcs' },
          { name: 'Potatoes', quantity: 4, unit: 'pcs' },
          { name: 'Cabbage', quantity: 300, unit: 'g' },
          { name: 'Carrot', quantity: 1, unit: 'pcs' },
          { name: 'Onion', quantity: 1, unit: 'pcs' },
          { name: 'Tomato paste', quantity: 2, unit: 'tbsp' },
          { name: 'Garlic', quantity: 2, unit: 'cloves' },
          { name: 'Sour cream', quantity: 100, unit: 'g' }
        ],
        steps: [
          'Simmer the beef in 3 l of salted water for 60 minutes, skimming the foam.',
          'Add diced potatoes and shredded cabbage, cook 15 minutes.',
          'Sauté grated beetroot, carrot and onion with tomato paste in oil for 10 minutes.',
          'Add the sauté to the pot with crushed garlic, simmer 10 more minutes.',
          'Rest 20 minutes off the heat. Serve with sour cream and fresh dill.'
        ]
      },
      {
        id: 'varenyky',
        name: 'Varenyky with potatoes',
        category: 'Main dishes',
        image: 'img/varenyky.jpg',
        description: 'Hand-folded dumplings with potato and onion filling, served with butter and sour cream.',
        servings: 4,
        timeMinutes: 120,
        ingredients: [
          { name: 'Flour', quantity: 500, unit: 'g' },
          { name: 'Potatoes', quantity: 1, unit: 'kg' },
          { name: 'Onion', quantity: 2, unit: 'pcs' },
          { name: 'Butter', quantity: 100, unit: 'g' },
          { name: 'Sour cream', quantity: 200, unit: 'g' },
          { name: 'Salt', quantity: 1, unit: 'tsp' },
          { name: 'Egg', quantity: 1, unit: 'pcs' }
        ],
        steps: [
          'Boil the potatoes, mash with one sautéed onion and salt. Cool the filling.',
          'Knead flour, egg, salt and 250 ml warm water into a soft dough. Rest 30 minutes.',
          'Roll the dough thin, cut circles, fill and pinch the edges closed.',
          'Boil in salted water until they float, then 2 more minutes.',
          'Toss with butter and the second onion, fried golden. Serve with sour cream.'
        ]
      },
      {
        id: 'chicken-kiev',
        name: 'Chicken Kiev',
        category: 'Main dishes',
        image: 'img/chicken-kiev.jpg',
        description: 'Breaded chicken fillet with garlic-herb butter that melts out on the first cut.',
        servings: 4,
        timeMinutes: 45,
        ingredients: [
          { name: 'Chicken fillet', quantity: 4, unit: 'pcs' },
          { name: 'Butter', quantity: 150, unit: 'g' },
          { name: 'Dill', quantity: 1, unit: 'bunch' },
          { name: 'Garlic', quantity: 2, unit: 'cloves' },
          { name: 'Breadcrumbs', quantity: 100, unit: 'g' },
          { name: 'Flour', quantity: 100, unit: 'g' },
          { name: 'Egg', quantity: 2, unit: 'pcs' },
          { name: 'Oil', quantity: 500, unit: 'ml' }
        ],
        steps: [
          'Mix softened butter with chopped dill and crushed garlic. Chill into 4 logs.',
          'Pound the fillets thin, wrap each around a butter log, sealing well.',
          'Coat in flour, beaten egg, then breadcrumbs. Repeat egg and breadcrumbs once.',
          'Freeze 15 minutes so the butter stays inside.',
          'Deep-fry at 175 °C for 6-8 minutes until deep golden. Rest 3 minutes before cutting.'
        ]
      },
      {
        id: 'olivier',
        name: 'Olivier salad',
        category: 'Salads',
        image: 'img/olivier.jpg',
        description: 'Festive potato salad with chicken, eggs, pickles and peas in mayonnaise.',
        servings: 8,
        timeMinutes: 60,
        ingredients: [
          { name: 'Potatoes', quantity: 4, unit: 'pcs' },
          { name: 'Carrot', quantity: 2, unit: 'pcs' },
          { name: 'Egg', quantity: 5, unit: 'pcs' },
          { name: 'Chicken breast', quantity: 400, unit: 'g' },
          { name: 'Pickles', quantity: 200, unit: 'g' },
          { name: 'Green peas', quantity: 1, unit: 'can' },
          { name: 'Mayonnaise', quantity: 200, unit: 'g' }
        ],
        steps: [
          'Boil the potatoes, carrots and eggs until done. Cool and peel.',
          'Poach the chicken breast in salted water for 25 minutes. Cool.',
          'Dice everything into small even cubes, including the pickles.',
          'Fold in the drained peas and mayonnaise. Season with salt and pepper.',
          'Chill at least 1 hour before serving.'
        ]
      },
      {
        id: 'syrniki',
        name: 'Syrniki',
        category: 'Breakfast',
        image: 'img/syrniki.jpg',
        description: 'Cottage cheese pancakes, crisp outside and soft inside. Weekend breakfast favorite.',
        servings: 3,
        timeMinutes: 30,
        ingredients: [
          { name: 'Cottage cheese', quantity: 500, unit: 'g' },
          { name: 'Egg', quantity: 2, unit: 'pcs' },
          { name: 'Flour', quantity: 4, unit: 'tbsp' },
          { name: 'Sugar', quantity: 2, unit: 'tbsp' },
          { name: 'Oil', quantity: 3, unit: 'tbsp' }
        ],
        steps: [
          'Mix cottage cheese, eggs, sugar and flour into a thick dough.',
          'Shape small patties with floured hands, about 1.5 cm thick.',
          'Fry in oil over medium heat, 3-4 minutes per side until golden.',
          'Serve warm with sour cream, jam or fresh berries.'
        ]
      }
    ]
  };
});
