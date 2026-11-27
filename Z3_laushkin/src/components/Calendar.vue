<script setup>
import { computed, ref } from 'vue';
import CalendarEntries from './CalendarEntries.vue';
import { parseApiDate, timeLabel, toDateTimeInput } from '../dates.js';

const props = defineProps({
  tasks: { type: Array, required: true },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(['select-task', 'create-task']);

const views = [
  { value: 'month', label: 'Mesiac' },
  { value: 'week', label: 'Týždeň' },
  { value: 'day', label: 'Deň' },
];

const weekdays = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];
const monthFormat = new Intl.DateTimeFormat('sk-SK', { month: 'long', year: 'numeric' });
const dayFormat = new Intl.DateTimeFormat('sk-SK', { dateStyle: 'full' });
const weekFormat = new Intl.DateTimeFormat('sk-SK', { day: 'numeric', month: 'long', year: 'numeric' });
const weekdayFormat = new Intl.DateTimeFormat('sk-SK', { weekday: 'long', day: 'numeric', month: 'numeric' });

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, count) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
}

function startOfWeek(date) {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return addDays(date, -daysSinceMonday);
}

function datesInView(date, currentView) {
  if (currentView === 'day') return [date];

  if (currentView === 'week') {
    const firstDay = startOfWeek(date);
    return Array.from({ length: 7 }, (_, index) => addDays(firstDay, index));
  }

  const firstOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  const lastOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  const firstDay = startOfWeek(firstOfMonth);
  const lastDay = addDays(startOfWeek(lastOfMonth), 6);
  const dates = [];
  for (let day = firstDay; day <= lastDay; day = addDays(day, 1)) {
    dates.push(day);
  }
  return dates;
}

function overlapsDay(start, end, day, nextDay) {
  // Midnight ends a spanning task on the previous day, but a point belongs to its own day.
  if (+start === +end) return start >= day && start < nextDay;
  return start < nextDay && end > day && end >= start;
}

function intervalLabel(start, end, day, nextDay) {
  if (start <= day && end >= nextDay) return 'Celý deň';
  if (+start === +end) return timeLabel(start);
  const from = start < day ? '00:00' : timeLabel(start);
  const to = end >= nextDay ? '24:00' : timeLabel(end);
  return `${from} – ${to}`;
}

const today = ref(startOfDay(new Date()));
const selectedDay = ref(today.value);
const view = ref('month');

const dates = computed(() => datesInView(selectedDay.value, view.value));
const taskIntervals = computed(() => props.tasks.map((task) => ({
  task,
  start: parseApiDate(task.date_from),
  end: parseApiDate(task.date_to),
})).sort((first, second) => first.start - second.start));

const days = computed(() => dates.value.map((date) => {
  const nextDay = addDays(date, 1);
  const entries = taskIntervals.value
    .filter(({ start, end }) => overlapsDay(start, end, date, nextDay))
    .map(({ task, start, end }) => ({ task, time: intervalLabel(start, end, date, nextDay) }));
  return {
    date,
    key: date.toISOString(),
    entries,
    label: dayFormat.format(date),
    isToday: +date === +today.value,
    isSelected: +date === +selectedDay.value,
    outsideMonth: view.value === 'month' && date.getMonth() !== selectedDay.value.getMonth(),
  };
}));

const selectedCalendarDay = computed(() => days.value.find((day) => day.isSelected));
const periodTitle = computed(() => {
  if (view.value === 'month') return monthFormat.format(selectedDay.value);
  if (view.value === 'day') return dayFormat.format(selectedDay.value);
  return weekFormat.formatRange(dates.value[0], dates.value[6]);
});

function movePeriod(direction) {
  const date = selectedDay.value;
  if (view.value === 'month') {
    selectedDay.value = new Date(date.getFullYear(), date.getMonth() + direction, 1);
  } else {
    selectedDay.value = addDays(date, direction * (view.value === 'week' ? 7 : 1));
  }
}

function goToToday() {
  today.value = startOfDay(new Date());
  selectedDay.value = today.value;
}

function createOnDay(day) {
  const start = new Date(day);
  const end = new Date(day);
  start.setHours(9, 0, 0, 0);
  end.setHours(10, 0, 0, 0);
  emit('create-task', { date_from: toDateTimeInput(start), date_to: toDateTimeInput(end) });
}
</script>

<template>
  <section class="calendar" :class="`calendar-${view}`" aria-labelledby="calendar-period">
    <div class="calendar-header">
      <h2 id="calendar-period" aria-live="polite">{{ periodTitle }}</h2>
      <div class="calendar-controls">
        <div class="calendar-buttons" role="group" aria-label="Obdobie kalendára">
          <button type="button" class="calendar-button calendar-arrow" aria-label="Predchádzajúce obdobie" @click="movePeriod(-1)">‹</button>
          <button type="button" class="calendar-button" @click="goToToday">Dnes</button>
          <button type="button" class="calendar-button calendar-arrow" aria-label="Nasledujúce obdobie" @click="movePeriod(1)">›</button>
        </div>
        <div class="calendar-buttons" role="group" aria-label="Zobrazenie kalendára">
          <button
            v-for="option in views"
            :key="option.value"
            type="button"
            class="calendar-button"
            :aria-pressed="view === option.value"
            @click="view = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>
    </div>

    <div class="calendar-legend">
      <span><i class="calendar-dot" aria-hidden="true"></i> Nedokončené</span>
      <span><i class="calendar-check" aria-hidden="true">✓</i> Dokončené</span>
    </div>

    <div v-if="view === 'month'" class="calendar-weekdays" aria-hidden="true">
      <span v-for="weekday in weekdays" :key="weekday">{{ weekday }}</span>
    </div>

    <div class="calendar-grid">
      <div
        v-for="day in days"
        :key="day.key"
        class="calendar-cell"
        :class="{ 'calendar-today': day.isToday, 'calendar-outside-month': day.outsideMonth }"
      >
        <button
          v-if="view === 'month'"
          type="button"
          class="calendar-day-picker"
          :aria-label="`${day.label}. Počet úloh: ${day.entries.length}.`"
          :aria-current="day.isToday ? 'date' : undefined"
          :aria-pressed="day.isSelected"
          @click="selectedDay = day.date"
        >
          {{ day.date.getDate() }}
          <span v-if="day.entries.length" class="calendar-dot" aria-hidden="true"></span>
        </button>
        <div class="calendar-cell-content">
          <button
            type="button"
            class="calendar-add-day"
            :aria-label="`Pridať úlohu – ${day.label}`"
            :aria-current="day.isToday ? 'date' : undefined"
            :disabled="disabled"
            @click="createOnDay(day.date)"
          >
            <span>{{ view === 'month' ? day.date.getDate() : weekdayFormat.format(day.date) }}</span>
            <span class="calendar-plus" aria-hidden="true">+</span>
          </button>
          <CalendarEntries :entries="day.entries" :disabled="disabled" @select-task="emit('select-task', $event)" />
          <p v-if="view !== 'month' && !day.entries.length" class="calendar-empty">Žiadne úlohy</p>
        </div>
      </div>
    </div>

    <div v-if="view === 'month' && selectedCalendarDay" class="calendar-mobile-agenda">
      <button
        type="button"
        class="calendar-add-day"
        :aria-label="`Pridať úlohu – ${selectedCalendarDay.label}`"
        :disabled="disabled"
        @click="createOnDay(selectedCalendarDay.date)"
      >
        <span>{{ selectedCalendarDay.label }}</span>
        <span class="calendar-plus" aria-hidden="true">+</span>
      </button>
      <CalendarEntries :entries="selectedCalendarDay.entries" :disabled="disabled" @select-task="emit('select-task', $event)" />
      <p v-if="!selectedCalendarDay.entries.length" class="calendar-empty">Žiadne úlohy</p>
    </div>
  </section>
</template>

<style scoped src="./calendar.css"></style>
