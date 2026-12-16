// Available emojis for new habits.
const availableEmojis = ['📚', '🏋️', '🧘', '💧', '💻', '🎨', '🎯', '🌱'];
let selectedEmoji = availableEmojis[0];

const fallbackQuotes = [
  {
    quote: 'Small steps every day lead to big changes.',
    author: 'Habitly',
  },
  {
    quote: 'Consistency is more important than perfection.',
    author: 'Habitly',
  },
  {
    quote: 'Your future is built by what you do today.',
    author: 'Habitly',
  },
];

async function fetchDailyQuote() {
  try {
    const response = await fetch('https://dummyjson.com/quotes/random');

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    quoteText.textContent = data.quote;
    quoteAuthor.textContent = data.author;
  } catch (error) {
    console.error('Failed to fetch daily quote:', error);

    const randomIndex = Math.floor(Math.random() * fallbackQuotes.length);
    const fallbackQuote = fallbackQuotes[randomIndex];

    quoteText.textContent = fallbackQuote.quote;
    quoteAuthor.textContent = fallbackQuote.author;
  }
}

// Initial habit data.
let habits = [
  {
    id: 1,
    name: 'Reading',
    emoji: '📚',
    completedDates: [],
  },
  {
    id: 2,
    name: 'Exercise',
    emoji: '🏋️',
    completedDates: [],
  },
  {
    id: 3,
    name: 'Meditation',
    emoji: '🧘',
    completedDates: [],
  },
  {
    id: 4,
    name: 'Drinking Water',
    emoji: '💧',
    completedDates: [],
  },
  {
    id: 5,
    name: 'Coding',
    emoji: '💻',
    completedDates: [],
  },
];

// DOM elements.
const habitGrid = document.getElementById('habit-grid');
const doneToday = document.getElementById('done-today');
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const emojiPicker = document.getElementById('emoji-picker');
const habitForm = document.getElementById('habit-form');
const habitNameInput = document.getElementById('habit-name');
const formError = document.getElementById('form-error');

// Escapes HTML characters in user-provided text.
function escapeHTML(value) {
  const entities = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

// Returns today's date in YYYY-MM-DD format.
function getTodayDate() {
  return new Date().toLocaleDateString('en-CA');
}

// Returns a date from a specified number of days ago.
function getDateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toLocaleDateString('en-CA');
}

// Calculates the current consecutive completion days for a habit.
function calculateStreak(habit) {
  const completedDates = habit.completedDates;
  const today = getTodayDate();
  const yesterday = getDateDaysAgo(1);

  let currentStreak = 0;
  let checkDate = completedDates.includes(today) ? today : yesterday;

  while (completedDates.includes(checkDate)) {
    currentStreak++;

    const previousDay = new Date(`${checkDate}T00:00:00`);
    previousDay.setDate(previousDay.getDate() - 1);
    checkDate = previousDay.toLocaleDateString('en-CA');
  }
  return currentStreak;
}

// Creates the HTML for a single habit card.
function createHabitCard(habit) {
  const today = getTodayDate();
  const isCompleted = habit.completedDates.includes(today);
  const streak = calculateStreak(habit);

  return `
    <article class="habit-card">
      <span aria-hidden="true">${habit.emoji}</span>
      <h3>${escapeHTML(habit.name)}</h3>

      <p class="habit-streak">
      ${streak} day streak
      </p>

      <button
        type="button"
        class="button complete-button ${isCompleted ? 'completed' : ''}"
        data-id="${habit.id}"
      >
        ${isCompleted ? 'Completed' : 'Complete'}
      </button>

      <button
        type="button"
        class="delete-button"
        data-id="${habit.id}"
      >
        Delete
      </button>
    </article>
  `;
}

// Renders the available emoji options.
function renderEmojiPicker() {
  emojiPicker.innerHTML = availableEmojis
    .map((emoji) => {
      return `
      <button
        type="button"
        class="emoji-option"
        data-emoji="${emoji}"
        aria-pressed="${emoji === selectedEmoji}"
      >
        ${emoji}
      </button>
    `;
    })
    .join('');
}
loadHabits();
renderHabits();
renderEmojiPicker();
fetchDailyQuote();

// Handle emoji selection.
emojiPicker.addEventListener('click', (event) => {
  const button = event.target.closest('.emoji-option');

  if (!button) return;

  selectedEmoji = button.dataset.emoji;
  renderEmojiPicker();
});

// Handle adding a new habit.
habitForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const habitName = habitNameInput.value.trim();

  if (!habitName) {
    formError.textContent = 'Please enter a habit name.';
    return;
  }

  const isDuplicate = habits.some(
    (habit) => habit.name.toLowerCase() === habitName.toLowerCase(),
  );

  if (isDuplicate) {
    formError.textContent = 'This habit already exists.';
    return;
  }

  const newHabit = {
    id: Date.now(),
    name: habitName,
    emoji: selectedEmoji,
    completedDates: [],
  };

  habits.push(newHabit);
  saveHabits();
  renderHabits();

  habitNameInput.value = '';
  formError.textContent = '';
});

// Handle deleting a habit using event delegation.
habitGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.delete-button');
  if (!button) return;

  const habitId = Number(button.dataset.id);
  const habitIndex = habits.findIndex((habit) => habit.id === habitId);
  if (habitIndex === -1) return;

  const shouldDelete = confirm(`Are you sure want to delete this habit?`);
  if (!shouldDelete) return;

  habits.splice(habitIndex, 1);
  saveHabits();
  renderHabits();
});

habitGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.complete-button');
  if (!button) return;

  const habitId = Number(button.dataset.id);
  const habitIndex = habits.findIndex((habit) => habit.id === habitId);
  const today = getTodayDate();
  if (habitIndex === -1) return;

  const completedIndex = habits[habitIndex].completedDates.indexOf(today);

  if (completedIndex !== -1) {
    habits[habitIndex].completedDates.splice(completedIndex, 1);
  } else {
    habits[habitIndex].completedDates.push(today);
  }
  saveHabits();
  renderHabits();
});

// Updates the count of habits completed today.
function updateSummary() {
  const today = getTodayDate();

  const completedHabits = habits.filter((habit) =>
    habit.completedDates.includes(today),
  );

  const completedCount = completedHabits.length;
  const totalCount = habits.length;
  doneToday.textContent = `${completedCount}/${totalCount}`;
}

// Renders all habit cards or the empty state.
function renderHabits() {
  if (habits.length === 0) {
    habitGrid.innerHTML = `
      <div>No habits yet</div>
      <p>Add your first habit to start building a better routine.</p>
    `;

    updateSummary();
    return;
  }

  habitGrid.innerHTML = habits.map(createHabitCard).join('');
  updateSummary();
}

// Saves habits to localStorage.
function saveHabits() {
  try {
    localStorage.setItem('habits', JSON.stringify(habits));
  } catch (error) {
    console.error('Failed to save habits:', error);
  }
}

// Loads habits from localStorage.
function loadHabits() {
  try {
    const savedHabits = localStorage.getItem('habits');

    if (!savedHabits) return;

    const parsedHabits = JSON.parse(savedHabits);

    const isValidHabits =
      Array.isArray(parsedHabits) &&
      parsedHabits.every(
        (habit) =>
          habit &&
          typeof habit.id === 'number' &&
          typeof habit.name === 'string' &&
          typeof habit.emoji === 'string' &&
          Array.isArray(habit.completedDates) &&
          habit.completedDates.every((date) => typeof date === 'string'),
      );

    if (isValidHabits) {
      habits = parsedHabits;
    }
  } catch (error) {
    console.error('Failed to load habits:', error);
  }
}
