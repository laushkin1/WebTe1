<script setup>
import AppDialog from './AppDialog.vue'

defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  confirmLabel: { type: String, required: true },
  busy: Boolean,
  error: String,
})
const emit = defineEmits(['confirm', 'close'])
</script>

<template>
  <AppDialog :title="title" :busy="busy" @close="emit('close')">
    <p class="confirm-description">{{ description }}</p>
    <p v-if="error" class="task-dialog-message task-dialog-error" role="alert">{{ error }}</p>
    <div class="task-dialog-actions">
      <button class="btn btn-muted" type="button" :disabled="busy" data-initial-focus @click="emit('close')">
        Zrušiť
      </button>
      <button class="btn btn-accent" type="button" :disabled="busy" @click="emit('confirm')">
        {{ busy ? 'Prebieha…' : confirmLabel }}
      </button>
    </div>
  </AppDialog>
</template>

<style scoped>
.confirm-description {
  overflow-wrap: anywhere;
}
</style>
