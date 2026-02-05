(() => {
  // -------------------- STATE --------------------
  const RECIPES = [
    { id: 1, title: 'Pasta Alfredo', difficulty: 'easy', time: 20, description: 'Creamy pasta', ingredients: ['pasta', 'cream', 'cheese'], steps: ['Boil pasta', 'Make sauce', 'Mix'] },
    { id: 2, title: 'Veg Biryani', difficulty: 'medium', time: 45, description: 'Fragrant rice dish', ingredients: ['rice', 'vegetables', 'spices'], steps: ['Cook rice', 'Prepare veggies', 'Layer and cook'] },
    { id: 3, title: 'Chocolate Cake', difficulty: 'hard', time: 60, description: 'Rich chocolate cake', ingredients: ['flour', 'cocoa', 'eggs'], steps: ['Mix', 'Bake', 'Cool'] },
    { id: 4, title: 'Omelette', difficulty: 'easy', time: 10, description: 'Quick eggs', ingredients: ['eggs', 'salt', 'pepper'], steps: ['Beat eggs', 'Cook pan'] },
    { id: 5, title: 'Salad Bowl', difficulty: 'easy', time: 15, description: 'Healthy salad', ingredients: ['lettuce', 'tomato', 'cucumber'], steps: ['Chop', 'Mix'] },
    { id: 6, title: 'Paneer Curry', difficulty: 'medium', time: 35, description: 'Indian curry', ingredients: ['paneer', 'tomato', 'spices'], steps: ['Prepare gravy', 'Add paneer'] },
    { id: 7, title: 'Fried Rice', difficulty: 'medium', time: 25, description: 'Quick rice', ingredients: ['rice', 'soy sauce', 'veggies'], steps: ['Stir fry', 'Mix rice'] },
    { id: 8, title: 'Samosa', difficulty: 'hard', time: 50, description: 'Crispy snack', ingredients: ['potato', 'flour', 'spices'], steps: ['Prepare filling', 'Fry'] }
  ];

  let activeFilter = 'all';
  let activeSort = 'az';
  let searchQuery = '';
  let favorites = JSON.parse(localStorage.getItem('recipeFavorites')) || [];
  let debounceTimer;

  // -------------------- DOM --------------------
  const recipesEl = document.querySelector('#recipes');
  const filterButtons = document.querySelectorAll('.filters button');
  const sortButtons = document.querySelectorAll('.sorts button');
  const searchInput = document.querySelector('#search-input');
  const clearBtn = document.querySelector('#clear-search');
  const counterEl = document.querySelector('#recipe-counter');

  // -------------------- HELPERS --------------------
  const saveFavorites = () => localStorage.setItem('recipeFavorites', JSON.stringify(favorites));

  const isFavorite = id => favorites.includes(id);

  const toggleFavorite = id => {
    favorites = isFavorite(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    saveFavorites();
    updateDisplay();
  };

  const createRecipeCard = recipe => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-header">
        <h3>${recipe.title}</h3>
        <span class="favorite ${isFavorite(recipe.id) ? 'active' : ''}" data-id="${recipe.id}">♥</span>
      </div>
      <p>${recipe.description}</p>
      <span class="badge">${recipe.difficulty} • ${recipe.time} min</span>
      <div class="toggle" data-toggle="ingredients">Show ingredients</div>
      <ul class="ingredients hidden">${recipe.ingredients.map(i => `<li>${i}</li>`).join('')}</ul>
      <div class="toggle" data-toggle="steps">Show steps</div>
      <ol class="steps hidden">${recipe.steps.map(s => `<li>${s}</li>`).join('')}</ol>
    `;
    return card;
  };

  const updateCounter = (shown, total) => {
    counterEl.textContent = `Showing ${shown} of ${total} recipes`;
  };

  // -------------------- FILTERS --------------------
  const applySearch = recipes => {
    if (!searchQuery) return recipes;
    const q = searchQuery.toLowerCase();
    return recipes.filter(r =>
      r.title.toLowerCase().includes(q) ||
      r.ingredients.some(i => i.toLowerCase().includes(q)) ||
      r.description.toLowerCase().includes(q)
    );
  };

  const applyFilter = recipes => {
    if (activeFilter === 'favorites') {
      return recipes.filter(r => isFavorite(r.id));
    }
    if (activeFilter === 'all') return recipes;
    return recipes.filter(r => r.difficulty === activeFilter);
  };

  const applySort = recipes => {
    const sorted = [...recipes];
    if (activeSort === 'az') sorted.sort((a,b) => a.title.localeCompare(b.title));
    if (activeSort === 'time') sorted.sort((a,b) => a.time - b.time);
    return sorted;
  };

  // -------------------- RENDER --------------------
  const render = recipes => {
    recipesEl.innerHTML = '';
    recipes.forEach(r => recipesEl.appendChild(createRecipeCard(r)));
  };

  const updateDisplay = () => {
    let data = applySearch(RECIPES);
    data = applyFilter(data);
    data = applySort(data);
    updateCounter(data.length, RECIPES.length);
    render(data);
  };

  // -------------------- EVENTS --------------------
  filterButtons.forEach(btn => btn.addEventListener('click', e => {
    filterButtons.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    activeFilter = e.target.dataset.filter;
    updateDisplay();
  }));

  sortButtons.forEach(btn => btn.addEventListener('click', e => {
    activeSort = e.target.dataset.sort;
    updateDisplay();
  }));

  searchInput.addEventListener('input', e => {
    clearTimeout(debounceTimer);
    clearBtn.classList.remove('hidden');
    debounceTimer = setTimeout(() => {
      searchQuery = e.target.value.trim();
      updateDisplay();
    }, 300);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearBtn.classList.add('hidden');
    updateDisplay();
  });

  recipesEl.addEventListener('click', e => {
    if (e.target.classList.contains('favorite')) {
      toggleFavorite(Number(e.target.dataset.id));
    }
    if (e.target.classList.contains('toggle')) {
      const type = e.target.dataset.toggle;
      const list = e.target.nextElementSibling;
      list.classList.toggle('hidden');
      e.target.textContent = list.classList.contains('hidden') ? `Show ${type}` : `Hide ${type}`;
    }
  });

  // -------------------- INIT --------------------
  updateDisplay();
})();