<script setup>
import { computed, onMounted, ref } from "vue";
import SiteHeader from "./components/SiteHeader.vue";
import Calendar from "./components/Calendar.vue";
import TaskList from "./components/TaskList.vue";
import TaskForm from "./components/TaskForm.vue";
import TaskDetails from "./components/TaskDetails.vue";
import ConfirmDialog from "./components/ConfirmDialog.vue";
import * as api from "./api.js";

const student = ref("xlaushkin");
const tasks = ref([]);
const ready = ref(false);
const busy = ref("");
const feedback = ref(null);
const section = ref("tasks");
const dialog = ref(null);
const dialogError = ref("");

const heroImage = `${import.meta.env.BASE_URL}planner.webp`;
const completed = computed(() => tasks.value.filter((task) => task.is_finished).length);
const selectedTask = computed(() => tasks.value.find((task) => task.id === dialog.value?.id));

async function run(label, operation, showInDialog = false) {
  if (busy.value) return;

  busy.value = label;
  feedback.value = null;
  dialogError.value = "";

  try {
    await operation();
  } catch (error) {
    if (showInDialog) {
      dialogError.value = error.message;
    } else {
      feedback.value = { error: true, text: error.message };
    }
  } finally {
    busy.value = "";
  }
}

function loadTasks(name = student.value) {
  return run("Načítavam úlohy…", async () => {
    if (name !== student.value) {
      student.value = name;
      tasks.value = [];
      ready.value = false;
    }

    tasks.value = await api.getTasks(name);
    ready.value = true;
    feedback.value = { text: "Zoznam úloh bol načítaný." };
  });
}

onMounted(loadTasks);

function openDialog(type, details = {}) {
  dialogError.value = "";
  feedback.value = null;
  dialog.value = { type, ...details };
}

function closeDialog() {
  dialog.value = null;
}

function createTask(initialDates) {
  openDialog("form", { initialDates });
}

function editTask(task) {
  openDialog("form", { id: task.id });
}

function askToDelete(task) {
  openDialog("delete", { id: task.id });
}

function replaceTask(updated) {
  tasks.value = tasks.value.map((task) => task.id === updated.id ? updated : task);
}

function showDetails(task) {
  openDialog("details", { id: task.id });
  run("Načítavam podrobnosti…", async () => {
    replaceTask(await api.getTask(student.value, task.id));
  }, true);
}

async function reloadAfterSuccess(message) {
  try {
    tasks.value = await api.getTasks(student.value);
    feedback.value = { text: message };
  } catch {
    tasks.value = [];
    ready.value = false;
    feedback.value = {
      error: true,
      text: `${message} Nepodarilo sa znova načítať zoznam. Použite tlačidlo Načítať.`,
    };
  }
}

function saveTask(data) {
  run("Ukladám úlohu…", async () => {
    const task = selectedTask.value;
    if (task) {
      replaceTask(await api.updateTask(student.value, task.id, data));
      closeDialog();
      feedback.value = { text: "Úloha bola upravená." };
    } else {
      await api.createTask(student.value, data);
      closeDialog();
      await reloadAfterSuccess("Úloha bola vytvorená.");
    }
  }, true);
}

function toggleStatus(task) {
  run("Mením stav úlohy…", async () => {
    const updated = await api.toggleTask(student.value, task);
    replaceTask(updated);
    feedback.value = { text: updated.is_finished ? "Úloha bola dokončená." : "Úloha bola opäť otvorená." };
  }, dialog.value?.type === "details");
}

function deleteTask() {
  run("Odstraňujem úlohu…", async () => {
    const id = selectedTask.value.id;
    await api.deleteTask(student.value, id);
    tasks.value = tasks.value.filter((task) => task.id !== id);
    closeDialog();
    feedback.value = { text: "Úloha bola odstránená." };
  }, true);
}

function resetTasks() {
  run("Obnovujem ukážkové úlohy…", async () => {
    await api.resetTasks(student.value);
    closeDialog();
    await reloadAfterSuccess("Ukážkové úlohy boli obnovené.");
  }, true);
}

function openAbout() {
  section.value = "about";
  document.getElementById("main").scrollIntoView();
}
</script>

<template>
  <a class="skip-link" href="#main">Preskočiť na obsah</a>
  <SiteHeader :section="section" :student="student" :busy="Boolean(busy)" @navigate="section = $event" @load="loadTasks" />

  <main id="main" class="site-container main-content">
    <section class="hero" aria-labelledby="page-title">
      <div class="hero-copy">
        <p class="eyebrow">Osobný plánovač</p>
        <h1 id="page-title">Môj TODO List</h1>
        <p class="hero-description">Naplánujte si povinnosti v kalendári a sledujte, čo už máte hotové.</p>
        <button class="btn btn-accent" type="button" :disabled="!ready || Boolean(busy)" @click="createTask()">
          <span aria-hidden="true">+</span> Nová úloha
        </button>
      </div>
      <img class="hero-image" :src="heroImage" alt="" width="1400" height="933" fetchpriority="high">
    </section>

    <div class="workspace-bar">
      <div class="workspace">
        <span class="workspace-dot" :class="{ 'is-ready': ready }" aria-hidden="true"></span>
        <span>Zoznam pre <strong>{{ student }}</strong></span>
      </div>
      <dl class="summary-counts" aria-label="Prehľad úloh">
        <div><dt>Spolu</dt><dd>{{ ready ? tasks.length : '–' }}</dd></div>
        <div><dt>Otvorené</dt><dd>{{ ready ? tasks.length - completed : '–' }}</dd></div>
        <div><dt>Dokončené</dt><dd>{{ ready ? completed : '–' }}</dd></div>
      </dl>
      <button class="btn btn-muted btn-sm reset-button" type="button" :disabled="!ready || Boolean(busy)" @click="openDialog('reset')">
        Obnoviť ukážkové úlohy
      </button>
    </div>

    <div class="app-status">
      <span v-if="busy" role="status">
        <span class="spinner-border spinner-border-sm" aria-hidden="true"></span> {{ busy }}
      </span>
      <span v-else-if="feedback" :class="feedback.error ? 'status-error' : 'status-success'" :role="feedback.error ? 'alert' : 'status'">
        {{ feedback.text }}
      </span>
    </div>

    <TaskList
      v-show="section === 'tasks'"
      :key="student"
      :tasks="tasks"
      :ready="ready"
      :busy="Boolean(busy)"
      @select-task="showDetails"
      @edit-task="editTask"
      @delete-task="askToDelete"
      @toggle-task="toggleStatus"
      @create-task="createTask"
    />

    <Calendar
      v-show="section === 'calendar'"
      :tasks="tasks"
      :disabled="!ready || Boolean(busy)"
      @select-task="showDetails"
      @create-task="createTask"
    />

    <section v-if="section === 'about'" class="panel about">
      <p class="eyebrow">WEBTE1 / Zadanie 3</p>
      <h2>O projekte</h2>
      <p>Môj TODO List spája zoznam osobných úloh s mesačným, týždenným a denným kalendárom. Úlohy načítava a ukladá cez univerzitné REST API.</p>
      <dl>
        <div><dt>Rozhranie</dt><dd>Vue 3, HTML, CSS a Bootstrap.</dd></div>
        <div><dt>Kalendár</dt><dd>Vlastný komponent Vue s dátumami v miestnom čase.</dd></div>
        <div><dt>Komunikácia</dt><dd>Fetch API. Prehliadač komunikuje priamo s univerzitným REST API.</dd></div>
        <div><dt>Zostavenie a písma</dt><dd>Vite, Bodoni Moda a DM Sans.</dd></div>
      </dl>
      <a class="text-link" href="https://wt1zadanie.iolab.sk/docs">Dokumentácia REST API <span aria-hidden="true">↗</span></a>
    </section>
  </main>

  <footer class="site-footer">
    <div class="site-container footer-content">
      <span class="wordmark">TODO LIST</span>
      <span>Ivan Laushkin · WEBTE1 · Zadanie 3</span>
      <button class="text-link" type="button" @click="openAbout">O projekte</button>
    </div>
  </footer>

  <TaskForm
    v-if="dialog?.type === 'form'"
    :key="dialog.id ?? 'new'"
    :task="selectedTask"
    :initial-dates="dialog.initialDates"
    :busy="Boolean(busy)"
    :error="dialogError"
    @save="saveTask"
    @close="closeDialog"
  />
  <TaskDetails
    v-if="dialog?.type === 'details' && selectedTask"
    :task="selectedTask"
    :busy="Boolean(busy)"
    :busy-label="busy"
    :feedback="feedback?.text"
    :error="dialogError"
    @edit="editTask(selectedTask)"
    @delete="askToDelete(selectedTask)"
    @toggle="toggleStatus(selectedTask)"
    @close="closeDialog"
  />
  <ConfirmDialog
    v-if="dialog?.type === 'delete' && selectedTask"
    title="Odstrániť úlohu?"
    :description="`Úloha „${selectedTask.title}“ bude odstránená zo zoznamu aj z kalendára.`"
    confirm-label="Odstrániť úlohu"
    :busy="Boolean(busy)"
    :error="dialogError"
    @confirm="deleteTask"
    @close="closeDialog"
  />
  <ConfirmDialog
    v-if="dialog?.type === 'reset'"
    title="Obnoviť ukážkové úlohy?"
    description="Všetky aktuálne úlohy budú odstránené a nahradené piatimi ukážkovými úlohami."
    confirm-label="Obnoviť úlohy"
    :busy="Boolean(busy)"
    :error="dialogError"
    @confirm="resetTasks"
    @close="closeDialog"
  />
</template>
