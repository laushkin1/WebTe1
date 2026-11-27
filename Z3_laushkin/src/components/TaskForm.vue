<script setup>
import { nextTick, ref } from 'vue'
import { parseApiDate, toDateTimeInput } from '../dates.js'
import AppDialog from './AppDialog.vue'

const props = defineProps({
  task: Object,
  initialDates: Object,
  busy: Boolean,
  error: String,
})
const emit = defineEmits(['save', 'close'])

const dateFields = [
  { name: 'date_from', label: 'Začiatok' },
  { name: 'date_to', label: 'Koniec' },
]
const values = ref(formValues())
const errors = ref({})

function formValues() {
  const task = props.task
  if (task) {
    return {
      title: task.title,
      description: task.description ?? '',
      date_from: toDateTimeInput(task.date_from),
      date_to: toDateTimeInput(task.date_to),
      is_finished: task.is_finished,
    }
  }

  const start = new Date()
  start.setSeconds(0, 0)
  const end = new Date(start.getTime() + 60 * 60 * 1000)

  return {
    title: '',
    description: '',
    date_from: props.initialDates?.date_from ?? toDateTimeInput(start),
    date_to: props.initialDates?.date_to ?? toDateTimeInput(end),
    is_finished: false,
  }
}

function readFormDate(value, originalDate) {
  // Reuse the original time if the value did not change during a repeated hour.
  const unchanged = originalDate && value === toDateTimeInput(originalDate)
  const date = unchanged ? parseApiDate(originalDate) : new Date(value)
  if (!Number.isFinite(date.getTime())) return null
  if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) return null

  // Some local times do not exist when the clock moves forward.
  const sameMinute = toDateTimeInput(date).slice(0, 16) === value.slice(0, 16)
  return unchanged || sameMinute ? date : null
}

async function save(event) {
  if (props.busy) return

  const { title, description, date_from, date_to, is_finished } = values.value
  const start = readFormDate(date_from, props.task?.date_from)
  const end = readFormDate(date_to, props.task?.date_to)
  const nextErrors = {}

  if (!title.trim()) nextErrors.title = 'Zadajte názov úlohy.'
  else if (Array.from(title).length > 200) nextErrors.title = 'Názov môže mať najviac 200 znakov.'
  if (Array.from(description).length > 1000) nextErrors.description = 'Popis môže mať najviac 1000 znakov.'
  if (!start) nextErrors.date_from = 'Zadajte platný dátum a čas začiatku.'
  if (!end) nextErrors.date_to = 'Zadajte platný dátum a čas ukončenia.'
  else if (start && start > end) nextErrors.date_to = 'Koniec musí byť v rovnakom čase ako začiatok alebo neskôr.'

  errors.value = nextErrors
  const firstError = Object.keys(nextErrors)[0]
  if (firstError) {
    const field = event.currentTarget.elements.namedItem(firstError)
    await nextTick()
    field?.focus()
    return
  }

  emit('save', {
    title,
    description,
    date_from: start.toISOString(),
    date_to: end.toISOString(),
    is_finished,
  })
}
</script>

<template>
  <AppDialog :title="task ? 'Upraviť úlohu' : 'Nová úloha'" :busy="busy" @close="emit('close')">
    <form class="task-form" novalidate :aria-busy="busy" @submit.prevent="save">
      <div>
        <label for="task-title-input" class="form-label">Názov</label>
        <input
          id="task-title-input"
          v-model="values.title"
          type="text"
          class="form-control"
          name="title"
          :disabled="busy"
          :aria-invalid="Boolean(errors.title)"
          :aria-describedby="errors.title ? 'title-error' : undefined"
          required
          data-initial-focus
          @input="errors.title = ''"
        >
        <p v-if="errors.title" id="title-error" class="task-field-error" role="alert">{{ errors.title }}</p>
      </div>

      <div>
        <label for="task-description" class="form-label">Popis <span>(nepovinný)</span></label>
        <textarea
          id="task-description"
          v-model="values.description"
          class="form-control"
          name="description"
          rows="3"
          :disabled="busy"
          :aria-invalid="Boolean(errors.description)"
          :aria-describedby="errors.description ? 'description-error' : undefined"
          @input="errors.description = ''"
        ></textarea>
        <p v-if="errors.description" id="description-error" class="task-field-error" role="alert">{{ errors.description }}</p>
      </div>

      <div class="task-form-dates">
        <div v-for="field in dateFields" :key="field.name">
          <label class="form-label" :for="field.name">{{ field.label }}</label>
          <input
            :id="field.name"
            v-model="values[field.name]"
            class="form-control"
            type="datetime-local"
            step="any"
            :name="field.name"
            :disabled="busy"
            :aria-invalid="Boolean(errors[field.name])"
            :aria-describedby="errors[field.name] ? field.name + '-error' : undefined"
            required
            @input="errors[field.name] = ''"
          >
          <p v-if="errors[field.name]" :id="field.name + '-error'" class="task-field-error" role="alert">
            {{ errors[field.name] }}
          </p>
        </div>
      </div>

      <label v-if="task" class="form-check">
        <input v-model="values.is_finished" class="form-check-input" type="checkbox" :disabled="busy">
        <span class="form-check-label">Úloha je dokončená</span>
      </label>

      <p v-if="error" class="task-dialog-message task-dialog-error" role="alert">{{ error }}</p>
      <div class="task-dialog-actions">
        <button class="btn btn-muted" type="button" :disabled="busy" @click="emit('close')">Zrušiť</button>
        <button class="btn btn-accent" type="submit" :disabled="busy">
          {{ busy ? 'Ukladá sa…' : task ? 'Uložiť zmeny' : 'Vytvoriť úlohu' }}
        </button>
      </div>
    </form>
  </AppDialog>
</template>

<style scoped>
.task-form,
.task-form-dates {
  display: grid;
  gap: .85rem;
}

.task-form-dates {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.task-form-dates > div,
.form-control {
  min-width: 0;
}

.form-label {
  margin-bottom: .35rem;
  font-size: .9rem;
  font-weight: 600;
}

.form-label span {
  color: var(--muted);
  font-weight: 400;
}

.task-field-error {
  margin: .3rem 0 0;
  color: #8d3428;
  font-size: .86rem;
}

.form-control[aria-invalid="true"] {
  border-color: #8d3428;
}

.task-dialog-actions,
.task-dialog-message {
  margin-top: 0;
}

@media (max-width: 545px) {
  .task-form-dates { grid-template-columns: 1fr; }
}
</style>
