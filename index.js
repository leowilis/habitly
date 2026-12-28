// Available emojis for new habits.
const availableEmojis = ['📚', '🏋️', '🧘', '💧', '💻', '🎨', '🎯', '🌱'];
const emojiLabels = {
  '📚': 'books',
  '🏋️': 'exercise',
  '🧘': 'meditation',
  '💧': 'water',
  '💻': 'coding',
  '🎨': 'art',
  '🎯': 'goals',
  '🌱': 'growth',
};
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

// Tracks the currently selected habit filter.
let activeFilter = 'all';

// DOM elements.
const habitGrid = document.getElementById('habit-grid');
const doneToday = document.getElementById('done-today');
const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const emojiPicker = document.getElementById('emoji-picker');
const habitForm = document.getElementById('habit-form');
const habitNameInput = document.getElementById('habit-name');
const formError = document.getElementById('form-error');
const habitFilters = document.querySelector('.habit-filters');
const bestStreak = document.getElementById('best-streak');
const weeklyCompletion = document.getElementById('weekly-completion');
const weeklyChart = document.getElementById('weekly-chart');
const themeToggle = document.getElementById('theme-toggle');
const currentDate = document.querySelector('header time');

// Theme configuration.
const THEME_STORAGE_KEY = 'habitly-theme';

// Applies the selected theme to the document.
function applyTheme(theme) {
  const isDark = theme === 'dark';

  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', 'Toggle dark mode');
}

// Loads the saved theme preference.
function loadTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    return savedTheme === 'dark' ? 'dark' : 'light';
  } catch (error) {
    console.error('Failed to load theme preference:', error);
    return 'light';
  }
}

// Saves the selected theme preference.
function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.error('Failed to save theme preference:', error);
  }
}

// Initializes the theme when the application loads.
function initializeTheme() {
  const savedTheme = loadTheme();

  applyTheme(savedTheme);
}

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

// Updates the header with the current local date.
function updateCurrentDate() {
  const today = new Date();

  currentDate.dateTime = getTodayDate();
  currentDate.textContent = today.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// Returns a date from a specified number of days ago.
function getDateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toLocaleDateString('en-CA');
}

// Returns completion data for the last seven days.
function getLastSevenDays() {
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const dateString = date.toLocaleDateString('en-CA');

    const completedCount = habits.filter((habit) =>
      habit.completedDates.includes(dateString),
    ).length;

    days.push({
      date: dateString,
      label: date.toLocaleDateString('en-US', {
        weekday: 'short',
      }),
      count: completedCount,
    });
  }

  return days;
}

// Calculates the completion rate for the last seven days.
function calculateWeeklyCompletion() {
  if (habits.length === 0) return 0;

  const days = getLastSevenDays();

  const totalCompletions = days.reduce((total, day) => {
    return total + day.count;
  }, 0);

  const totalPossibleCompletions = habits.length * 7;

  return Math.round((totalCompletions / totalPossibleCompletions) * 100);
}

// Renders the weekly completion chart.
function renderWeeklyChart() {
  const days = getLastSevenDays();

  const chartDescription = days
    .map((day) => {
      const fullDayName = new Date(`${day.date}T00:00:00`).toLocaleDateString(
        'en-US',
        { weekday: 'long' },
      );

      return `${fullDayName}: ${day.count} completed habits`;
    })
    .join('; ');

  weeklyChart.setAttribute('role', 'img');
  weeklyChart.setAttribute(
    'aria-label',
    `Weekly completion chart. ${chartDescription}.`,
  );

  const maxCompletion = Math.max(...days.map((day) => day.count), 1);

  weeklyChart.innerHTML = days
    .map((day) => {
      const barHeight = (day.count / maxCompletion) * 100;

      return `
        <div class="chart-bar">
          <span class="chart-count">${day.count}</span>

          <div class="chart-bar-track">
            <div
              class="chart-bar-fill"
              style="height: ${barHeight}%"
            ></div>
          </div>

          <span class="chart-label">${day.label}</span>
        </div>
      `;
    })
    .join('');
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

// Calculates the longest consecutive completion streak for a habit.
function calculateBestStreak(habit) {
  const completedDates = [...new Set(habit.completedDates)].sort();

  let currentStreak = 0;
  let bestStreak = 0;
  let previousDate = null;

  completedDates.forEach((completedDate) => {
    const date = new Date(`${completedDate}T00:00:00`);

    if (previousDate) {
      const expectedNextDate = new Date(previousDate);
      expectedNextDate.setDate(expectedNextDate.getDate() + 1);

      if (date.getTime() === expectedNextDate.getTime()) {
        currentStreak++;
      } else {
        currentStreak = 1;
      }
    } else {
      currentStreak = 1;
    }

    bestStreak = Math.max(bestStreak, currentStreak);
    previousDate = date;
  });

  return bestStreak;
}

// Returns habits based on the currently selected filter.
function getFilteredHabits() {
  const today = getTodayDate();

  switch (activeFilter) {
    case 'all':
      return habits;

    case 'done':
      return habits.filter((habit) => {
        return habit.completedDates.includes(today);
      });

    case 'pending':
      return habits.filter((habit) => {
        return !habit.completedDates.includes(today);
      });

    default:
      return habits;
  }
}

// Updates the active state of habit filter buttons.
function updateFilterButtons() {
  const buttons = habitFilters.querySelectorAll('.filter-button');

  buttons.forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;

    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', isActive);
  });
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
        aria-label="Select ${emojiLabels[emoji]}"
        aria-pressed="${emoji === selectedEmoji}"
      >
        ${emoji}
      </button>
    `;
    })
    .join('');
}
initializeTheme();
updateCurrentDate();
loadHabits();
updateFilterButtons();
renderHabits();
renderEmojiPicker();
fetchDailyQuote();

// Handle theme toggle.
themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.dataset.theme;
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

  applyTheme(newTheme);
  saveTheme(newTheme);
});

// Handle emoji selection.
emojiPicker.addEventListener('click', (event) => {
  const button = event.target.closest('.emoji-option');

  if (!button) return;

  selectedEmoji = button.dataset.emoji;
  renderEmojiPicker();

  emojiPicker.querySelector(`[data-emoji="${selectedEmoji}"]`)?.focus();
});

// Handle habit filter selection.
habitFilters.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-button');

  if (!button) return;

  activeFilter = button.dataset.filter;
  updateFilterButtons();
  renderHabits();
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
  habitNameInput.focus();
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

  const nextHabit = habits[habitIndex + 1] ?? habits[habitIndex - 1];
  habits.splice(habitIndex, 1);
  saveHabits();
  renderHabits();

  const nextDeleteButton = nextHabit
    ? habitGrid.querySelector(`.delete-button[data-id="${nextHabit.id}"]`)
    : null;

  const firstDeleteButton = habitGrid.querySelector('.delete-button');

  if (nextDeleteButton) {
    nextDeleteButton.focus();
  } else if (firstDeleteButton) {
    firstDeleteButton.focus();
  } else {
    habitNameInput.focus();
  }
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

  const updatedButton = habitGrid.querySelector(
    `.complete-button[data-id="${habitId}"]`,
  );

  if (updatedButton) {
    updatedButton.focus();
  } else {
    const activeFilterButton = habitFilters.querySelector(
      `[data-filter="${activeFilter}"]`,
    );

    activeFilterButton?.focus();
  }
});

// Updates the summary statistics.
function updateSummary() {
  const today = getTodayDate();

  const completedHabits = habits.filter((habit) =>
    habit.completedDates.includes(today),
  );

  const completedCount = completedHabits.length;
  const totalCount = habits.length;
  const bestStreakCount = Math.max(...habits.map(calculateBestStreak), 0);
  const weeklyCompletionRate = calculateWeeklyCompletion();

  doneToday.textContent = `${completedCount}/${totalCount}`;
  bestStreak.textContent = `${bestStreakCount} ${
    bestStreakCount === 1 ? 'day' : 'days'
  }`;
  weeklyCompletion.textContent = `${weeklyCompletionRate}%`;

  renderWeeklyChart();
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
  const filteredHabits = getFilteredHabits();

  if (filteredHabits.length === 0) {
    habitGrid.innerHTML = '<p>No habits match this filter.</p>';

    updateSummary();
    return;
  }

  habitGrid.innerHTML = filteredHabits.map(createHabitCard).join('');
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
