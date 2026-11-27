<script setup>
import { computed } from 'vue'
import { parseApiDate } from '../dates.js'

const props = defineProps({
  task: { type: Object, required: true },
})

const overdue = computed(() => !props.task.is_finished && parseApiDate(props.task.date_to) < new Date())
</script>

<template>
  <span class="task-status" :class="{ finished: task.is_finished, overdue }">
    <span class="status-dot" aria-hidden="true"></span>
    <span v-if="task.is_finished">Dokončená</span>
    <span v-else-if="overdue">Nedokončená · Po termíne</span>
    <span v-else>Nedokončená</span>
  </span>
</template>

<style scoped>
.task-status {
  display: inline-flex;
  align-items: baseline;
  gap: .45rem;
  color: var(--muted);
  font-size: .8rem;
  font-weight: 600;
}

.status-dot {
  flex: none;
  width: .45em;
  height: .45em;
  border-radius: 50%;
  background: currentColor;
}

.finished {
  color: var(--success);
}

.overdue {
  color: var(--warning);
}
</style>
