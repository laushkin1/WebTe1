<script setup>
defineProps({
  entries: { type: Array, required: true },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(['select-task']);
</script>

<template>
  <ul v-if="entries.length" class="entries">
    <li v-for="entry in entries" :key="entry.task.id">
      <button
        type="button"
        class="entry"
        :class="{ completed: entry.task.is_finished }"
        :disabled="disabled"
        @click="emit('select-task', entry.task)"
      >
        <span class="entry-time">{{ entry.time }}</span>
        <span class="entry-title">
          <span class="entry-status" aria-hidden="true">{{ entry.task.is_finished ? '✓' : '•' }}</span>
          <span class="visually-hidden">{{ entry.task.is_finished ? 'Dokončená úloha: ' : 'Nedokončená úloha: ' }}</span>
          <span>{{ entry.task.title }}</span>
        </span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.entries {
  display: grid;
  min-width: 0;
  gap: 0.3rem;
  margin: 0.35rem 0 0;
  padding: 0;
  list-style: none;
}

.entries > li {
  min-width: 0;
}

.entry {
  display: block;
  width: 100%;
  padding: 0.42rem 0.5rem;
  border: 1px solid var(--line, #d8d3ca);
  background: var(--surface-raised, #f5f3ef);
  color: var(--text, #161613);
  font: inherit;
  font-size: 0.8rem;
  line-height: 1.28;
  text-align: start;
  overflow-wrap: anywhere;
}

.entry:hover:not(:disabled) {
  border-color: var(--text, #161613);
}

.entry:disabled {
  opacity: 0.65;
}

.entry-time {
  display: block;
  margin-bottom: 0.16rem;
  color: var(--muted, #615d54);
  font-size: 0.72rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.entry-title {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
}

.entry-title > span:last-child {
  min-width: 0;
}

.entry-status {
  flex-shrink: 0;
  font-weight: 700;
}

.completed {
  border-color: #c9d5ca;
  background: #edf2eb;
}

.completed .entry-status {
  color: var(--success, #315a44);
}
</style>
