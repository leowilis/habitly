// Available emojis for new habits.
const availableEmojis = ['📚', '🏋️', '🧘', '💧', '💻', '🎨', '🎯', '🌱'];
let selectedEmoji = availableEmojis[0];

// Initial habit data.
const habits = [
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

// Creates the HTML for a single habit card.
function createHabitCard(habit) {
  return `
    <article class="habit-card">
      <span aria-hidden="true">${habit.emoji}</span>
      <h3>${escapeHTML(habit.name)}</h3>

      <button type="button" class="button complete-button">
        Complete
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

// Renders all habit cards or the empty state.
function renderHabits() {
  if (habits.length === 0) {
    habitGrid.innerHTML = `
      <div>No habits yet</div>
      <p>Add your first habit to start building a better routine.</p>
    `;
    return;
  }

  habitGrid.innerHTML = habits.map(createHabitCard).join('');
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
renderHabits();
renderEmojiPicker();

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
  renderHabits();
});
