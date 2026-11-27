<script setup>
import { dateTimeLabel } from '../dates.js'
import AppDialog from './AppDialog.vue'
import TaskStatus from './TaskStatus.vue'

defineProps({
  task: { type: Object, required: true },
  busy: Boolean,
  busyLabel: String,
  error: String,
  feedback: String,
})
const emit = defineEmits(['edit', 'delete', 'toggle', 'close'])
</script>

<template>
  <AppDialog :title="task.title" :busy="busy" @close="emit('close')">
    <TaskStatus :task="task" />
    <p class="task-description" :class="{ 'no-description': !task.description }">
      {{ task.description || 'Táto úloha nemá popis.' }}
    </p>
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

    <p v-if="busy" class="task-dialog-message" role="status">{{ busyLabel || 'Prebieha…' }}</p>
    <p v-else-if="error" class="task-dialog-message task-dialog-error" role="alert">{{ error }}</p>
    <p v-else-if="feedback" class="task-dialog-message task-dialog-success" role="status">{{ feedback }}</p>
    <div class="task-dialog-actions">
      <button class="btn btn-muted task-delete" type="button" :disabled="busy" @click="emit('delete')">
        Odstrániť
      </button>
      <button class="btn btn-muted" type="button" :disabled="busy" @click="emit('edit')">Upraviť</button>
      <button class="btn btn-accent" type="button" :disabled="busy" @click="emit('toggle')">
        {{ task.is_finished ? 'Znova otvoriť' : 'Dokončiť' }}
      </button>
    </div>
  </AppDialog>
</template>

<style scoped>
.task-description {
  margin: .7rem 0 1rem;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.no-description {
  color: var(--muted);
}

.task-period {
  display: flex;
  flex-wrap: wrap;
  gap: .5rem 1.5rem;
  padding: .8rem;
  margin: 0 0 1rem;
  background: var(--surface-raised);
}

.task-period dt {
  color: var(--muted);
  font-size: .84rem;
  font-weight: 600;
}

.task-period dd {
  margin: 0;
}

.btn.task-delete {
  color: #8d3428;
}
</style>
