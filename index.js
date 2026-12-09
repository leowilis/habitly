const availableEmojis = ['📚', '🏋️', '🧘', '💧', '💻', '🎨', '🎯', '🌱'];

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

const habitGrid = document.getElementById('habit-grid');
const doneToday = document.getElementById('done-today');


function createHabitCard(habit) {
  return `
    <article class="habit-card">
      <span>${habit.emoji}</span>
      <h3>${habit.name}</h3>
      <button class="button">Complete</button>
    </article>
  `;
}

function renderHabits() {
  habitGrid.innerHTML = habits.map(createHabitCard).join('');
}
renderHabits();

function renderHabits() {
  if (habits.length === 0) {
    habitGrid.innerHTML = `
    <div>No habits yet</div>
    <p>Add your first habit to start building a better routine.</p>
    `;
  } else {
    habitGrid.innerHTML = habits.map(createHabitCard).join('');
  }
}
