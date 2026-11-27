<script setup>
import { computed, ref } from 'vue'
import { parseApiDate } from '../dates.js'
import TaskCard from './TaskCard.vue'

const props = defineProps({
  tasks: { type: Array, required: true },
  busy: Boolean,
  ready: Boolean,
})
const emit = defineEmits(['select-task', 'edit-task', 'delete-task', 'toggle-task', 'create-task'])

const query = ref('')
const filter = ref('all')
const sortBy = ref('date_from')

const visibleTasks = computed(() => {
  const search = query.value.trim().toLocaleLowerCase('sk')
  const dateField = sortBy.value

  return props.tasks
    .filter(task => task.title.toLocaleLowerCase('sk').includes(search))
    .filter(task => filter.value === 'all' || task.is_finished === (filter.value === 'done'))
    .sort((first, second) => parseApiDate(first[dateField]) - parseApiDate(second[dateField]))
})
</script>

<template>
  <section class="task-list" id="ulohy" aria-labelledby="task-list-heading">
    <div class="task-list-heading">
      <h2 id="task-list-heading">Zoznam úloh</h2>
      <button class="btn btn-accent" type="button" :disabled="!ready || busy" @click="emit('create-task')">
        <span aria-hidden="true">+</span> Nová úloha
      </button>
    </div>

    <div class="task-filters">
      <div>
        <label class="form-label" for="task-search">Hľadať podľa názvu</label>
        <input id="task-search" v-model="query" class="form-control" type="search" :disabled="!ready">
      </div>
      <div>
        <label class="form-label" for="task-filter">Stav</label>
        <select id="task-filter" v-model="filter" class="form-select" :disabled="!ready">
          <option value="all">Všetky</option>
          <option value="open">Nedokončené</option>
          <option value="done">Dokončené</option>
        </select>
      </div>
      <div>
        <label class="form-label" for="task-sort">Zoradiť podľa</label>
        <select id="task-sort" v-model="sortBy" class="form-select" :disabled="!ready">
          <option value="date_from">Začiatku</option>
          <option value="date_to">Ukončenia</option>
        </select>
      </div>
    </div>

    <p v-if="!ready && !busy" class="task-empty">Načítajte svoj zoznam úloh pomocou identifikátora.</p>
    <p v-else-if="ready && !tasks.length" class="task-empty">Zatiaľ tu nemáte žiadne úlohy. Vytvorte si prvú.</p>
    <p v-else-if="ready && !visibleTasks.length" class="task-empty">Žiadne úlohy nezodpovedajú vyhľadávaniu a filtru.</p>
    <ul v-else-if="ready" class="task-cards">
      <TaskCard
        v-for="task in visibleTasks"
        :key="task.id"
        :task="task"
        :busy="busy"
        @select="emit('select-task', task)"
        @edit="emit('edit-task', task)"
        @delete="emit('delete-task', task)"
        @toggle="emit('toggle-task', task)"
      />
    </ul>
  </section>
</template>

<style scoped>
.task-list-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: .75rem;
  margin-bottom: 1.15rem;
}

.task-list-heading h2 {
  margin: 0;
}

.task-filters {
  display: grid;
  grid-template-columns: minmax(0, 2fr) repeat(2, minmax(0, 1fr));
  gap: .8rem;
  padding: 1rem;
  margin-bottom: 1rem;
  border-block: 1px solid var(--line);
  background: var(--surface-raised);
}

.task-filters > div {
  min-width: 0;
}

.form-label {
  margin-bottom: .35rem;
  font-size: .86rem;
  font-weight: 600;
}

.task-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  padding: 0;
  margin: 0;
  list-style: none;
}

.task-empty {
  padding: 1rem;
  margin-bottom: 0;
  border: 1px solid var(--line);
  color: var(--muted);
}

@media (max-width: 1000px) {
  .task-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 620px) {
  .task-cards { grid-template-columns: 1fr; }

  .task-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .task-filters > div:first-child { grid-column: 1 / -1; }
}

@media (max-width: 360px) {
  .task-filters { grid-template-columns: 1fr; }
}
</style>
