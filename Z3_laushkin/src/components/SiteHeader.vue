<script setup>
import { ref } from "vue";

const props = defineProps({
  section: { type: String, required: true },
  student: { type: String, required: true },
  busy: Boolean,
});
const emit = defineEmits(["navigate", "load"]);

const sections = [
  { id: "tasks", label: "Úlohy" },
  { id: "calendar", label: "Kalendár" },
  { id: "about", label: "O projekte" },
];

const name = ref(props.student);
const error = ref("");

function loadStudent() {
  const value = name.value.trim();
  const invalidName = /[/\\\x00-\x1f\x7f]/.test(value) || ["..", "."].includes(value);
  if (!value || value.length > 100 || invalidName) {
    error.value = "Zadajte platné prihlasovacie meno do 100 znakov.";
    return;
  }

  name.value = value;
  error.value = "";
  emit("load", value);
}
</script>

<template>
  <header class="site-header">
    <div class="site-container header-content">
      <button class="wordmark" type="button" aria-label="Môj TODO List — úlohy" @click="emit('navigate', 'tasks')">TODO LIST</button>

      <nav class="main-nav" aria-label="Hlavná navigácia">
        <button
          v-for="item in sections"
          :key="item.id"
          class="nav-link"
          type="button"
          :aria-current="section === item.id ? 'page' : undefined"
          @click="emit('navigate', item.id)"
        >{{ item.label }}</button>
      </nav>

      <form class="student-form" novalidate @submit.prevent="loadStudent">
        <label for="student-name">Identifikátor</label>
        <div class="student-controls">
          <input
            id="student-name"
            v-model="name"
            class="form-control"
            maxlength="100"
            autocomplete="off"
            spellcheck="false"
            :disabled="busy"
            :aria-invalid="Boolean(error)"
            :aria-describedby="error ? 'student-error' : undefined"
            @input="error = ''"
          >
          <button class="btn btn-muted" type="submit" :disabled="busy">Načítať</button>
        </div>
        <p v-if="error" id="student-error" class="student-error" role="alert">{{ error }}</p>
      </form>
    </div>
  </header>
</template>
