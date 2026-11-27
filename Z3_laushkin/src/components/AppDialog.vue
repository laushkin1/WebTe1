<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  title: { type: String, required: true },
  busy: Boolean,
})
const emit = defineEmits(['close'])
const dialog = ref(null)

onMounted(() => {
  dialog.value.showModal()
  dialog.value.querySelector('[data-initial-focus]')?.focus()
})

onBeforeUnmount(() => dialog.value.close())

function close() {
  if (!props.busy) emit('close')
}
</script>

<template>
  <dialog ref="dialog" class="task-dialog" aria-labelledby="task-dialog-heading" @cancel.prevent="close">
    <header class="task-dialog-header">
      <h2 id="task-dialog-heading">{{ title }}</h2>
      <button class="btn btn-muted task-dialog-close" type="button" aria-label="Zavrieť" :disabled="busy" @click="close">
        ×
      </button>
    </header>
    <slot />
  </dialog>
</template>

<style>
.task-dialog {
  width: min(38rem, calc(100% - 1.5rem));
  max-height: calc(100dvh - 1.5rem);
  padding: clamp(1.05rem, 3vw, 1.7rem);
  margin: auto;
  overflow-y: auto;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--line);
  box-shadow: 0 1.2rem 4rem #0002;
}

.task-dialog::backdrop {
  background: #191713a8;
}

.task-dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1rem;
  margin-bottom: 1.05rem;
  border-bottom: 1px solid var(--line);
}

.task-dialog-header h2 {
  margin: 0;
  font-size: clamp(1.45rem, 4vw, 2rem);
  overflow-wrap: anywhere;
}

.task-dialog .task-dialog-close {
  flex: none;
  width: 2.2rem;
  height: 2.2rem;
  padding: 0;
  font-size: 1.35rem;
  line-height: 1;
}

.task-dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: .5rem;
  margin-top: .9rem;
}

.task-dialog-message {
  padding: .65rem .8rem;
  margin: .75rem 0 0;
  overflow-wrap: anywhere;
  background: var(--surface-raised);
}

.task-dialog-error {
  color: #8d3428;
  background: #faf0ed;
}

.task-dialog-success {
  color: var(--success);
}
</style>
