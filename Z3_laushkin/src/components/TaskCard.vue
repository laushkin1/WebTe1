<script setup>
import { dateTimeLabel } from '../dates.js'
import TaskStatus from './TaskStatus.vue'

defineProps({
  task: { type: Object, required: true },
  busy: Boolean,
})
const emit = defineEmits(['select', 'edit', 'delete', 'toggle'])
</script>

<template>
  <li class="task-card">
    <TaskStatus :task="task" />
    <h3>
      <button class="task-title" type="button" :disabled="busy" @click="emit('select')">
        {{ task.title }}
      </button>
    </h3>
    <p v-if="task.description" class="task-description">{{ task.description }}</p>

    <dl class="task-period">
      <div>
        <dt>Začiatok</dt>
        <dd>{{ dateTimeLabel(task.date_from) }}</dd>
      </div>
      <div>
        <dt>Koniec</dt>
        <dd>{{ dateTimeLabel(task.date_to) }}</dd>
      </div>
    </dl>

    <div class="task-actions">
      <button class="btn btn-muted btn-sm" type="button" :disabled="busy" @click="emit('toggle')">
        {{ task.is_finished ? 'Znova otvoriť' : 'Dokončiť' }}
      </button>
      <button class="btn btn-muted btn-sm" type="button" :disabled="busy" @click="emit('edit')">
        Upraviť
      </button>
      <button class="btn btn-muted btn-sm task-delete" type="button" :disabled="busy" @click="emit('delete')">
        Odstrániť
      </button>
    </div>
  </li>
</template>

<style scoped>
.task-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  padding: clamp(1rem, 2.4vw, 1.6rem);
  border: 1px solid var(--line);
  background: var(--surface);
}

h3 {
  width: 100%;
  margin: .85rem 0 .5rem;
  font-size: 1.35rem;
  line-height: 1.18;
}

.task-title {
  padding: 0;
  color: var(--text);
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
  background: none;
  border: 0;
}

.task-title:hover:not(:disabled) {
  text-decoration: underline;
  text-underline-offset: .17em;
}

.task-description {
  margin: 0 0 .85rem;
  color: var(--muted);
  font-size: .94rem;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.task-period {
  display: flex;
  flex-wrap: wrap;
  gap: .6rem 1.35rem;
  width: 100%;
  padding-top: .85rem;
  margin: auto 0 1rem;
  border-top: 1px solid var(--line);
  font-size: .85rem;
}

.task-period dt {
  color: var(--muted);
  font-weight: 600;
}

.task-period dd {
  margin: 0;
}

.task-actions {
  display: flex;
  flex-wrap: wrap;
  gap: .35rem;
}

.task-actions .btn {
  min-height: 2.05rem;
}

.btn.task-delete {
  color: #8d3428;
}
</style>
