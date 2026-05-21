<template>
  <div class="app">
    <header class="hero">
      <nav class="topbar">
        <div class="brand">
          <div class="brand-icon">U</div>
          <div>
            <strong>Uptime Monitor</strong>
            <span>{{ t.projectLabel }}</span>
          </div>
        </div>

        <div class="top-actions">
          <div class="language-switcher">
            <button
              :class="{ active: language === 'fr' }"
              @click="language = 'fr'"
            >
              FR
            </button>
            <button
              :class="{ active: language === 'de' }"
              @click="language = 'de'"
            >
              DE
            </button>
          </div>

          <div class="view-switcher">
            <button
              :class="{ active: currentView === 'dashboard' }"
              @click="currentView = 'dashboard'"
            >
              {{ t.dashboardNav }}
            </button>
            <button
              :class="{ active: currentView === 'status' }"
              @click="currentView = 'status'"
            >
              {{ t.statusNav }}
            </button>
          </div>
        </div>
      </nav>

      <section class="hero-content">
        <div class="hero-text">
          <p class="eyebrow">{{ t.projectLabel }}</p>
          <h1>{{ t.title }}</h1>
          <p class="subtitle">
            {{ t.subtitle }}
          </p>

          <div class="hero-badges">
            <span>Vue.js</span>
            <span>Node.js</span>
            <span>SQLite</span>
            <span>Monitoring</span>
          </div>
        </div>

        <div class="hero-panel">
          <span>{{ t.globalStatus }}</span>
          <strong :class="overallStatusClass">
            {{ overallStatusText }}
          </strong>
          <div class="hero-panel-grid">
            <div>
              <small>{{ t.onlineSites }}</small>
              <b>{{ onlineCount }} / {{ monitors.length }}</b>
            </div>
            <div>
              <small>{{ t.averageUptime }}</small>
              <b>{{ averageUptime }}</b>
            </div>
          </div>
        </div>
      </section>
    </header>

    <main class="container">
      <template v-if="currentView === 'dashboard'">
        <MonitorForm :t="t" @monitor-created="handleMonitorCreated" />

        <MonitorTable
          :t="t"
          :monitors="monitors"
          :loading="loading"
          :language="language"
          @refresh="fetchMonitorStats"
          @check-one="checkOneMonitor"
          @check-all="checkAllMonitors"
        />
      </template>

      <StatusPage
        v-else
        :t="t"
        :monitors="monitors"
        :loading="loading"
        :language="language"
        @check-all="checkAllMonitors"
      />

      <p v-if="errorMessage" class="global-error">
        {{ errorMessage }}
      </p>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import MonitorForm from "./components/MonitorForm.vue";
import MonitorTable from "./components/MonitorTable.vue";
import StatusPage from "./components/StatusPage.vue";
import api from "./services/api";

const language = ref("fr");
const currentView = ref("dashboard");
const monitors = ref([]);
const loading = ref(false);
const errorMessage = ref("");

const translations = {
  fr: {
    projectLabel: "Projet DevOps Monitoring",
    title: "Uptime Monitor & Status Page",
    subtitle:
      "Une application full-stack pour surveiller la disponibilité des sites web, mesurer les temps de réponse et présenter une page de statut claire et professionnelle.",

    dashboardNav: "Dashboard",
    statusNav: "Page de statut",

    formEyebrow: "Nouvelle surveillance",
    formTitle: "Ajouter un site à surveiller",
    formDescription:
      "Ajoute une URL pour vérifier si le site est en ligne ou hors ligne.",
    siteNameLabel: "Nom du site",
    siteNamePlaceholder: "Exemple : Mon portfolio",
    siteUrlLabel: "URL du site",
    siteUrlPlaceholder: "https://exemple.com",
    submitButton: "Ajouter le site",
    loadingButton: "Ajout en cours...",
    requiredError: "Veuillez remplir le nom du site et l’URL.",
    successMessage: "Site ajouté avec succès.",
    genericError: "Une erreur est survenue lors de l’ajout du site.",

    dashboardEyebrow: "Dashboard",
    dashboardTitle: "Sites surveillés",
    dashboardDescription:
      "Liste des sites enregistrés avec leur statut, leur disponibilité et leur temps de réponse.",
    refreshButton: "Actualiser",
    checkAllButton: "Vérifier tous",
    checkButton: "Vérifier",
    loadingMonitors: "Chargement des sites...",
    emptyMonitors: "Aucun site surveillé pour le moment.",
    tableName: "Site",
    tableStatus: "Statut",
    tableUptime: "Uptime",
    tableResponseTime: "Temps moyen",
    tableTotalChecks: "Checks",
    tableLastChecked: "Dernière vérification",
    tableActions: "Actions",
    deleteButton: "Supprimer",
    deleteError: "Impossible de supprimer ce site.",
    fetchError: "Impossible de charger les statistiques.",
    checkError: "Impossible de vérifier ce site.",
    checkAllError: "Impossible de vérifier tous les sites.",

    publicStatusEyebrow: "Statut public",
    publicStatusTitle: "État des services",
    publicStatusDescription:
      "Cette page affiche l’état actuel des sites surveillés, leur disponibilité et les dernières vérifications.",
    globalStatus: "État général",
    onlineSites: "Sites en ligne",
    averageUptime: "Disponibilité moyenne"
  },

  de: {
    projectLabel: "DevOps-Monitoring-Projekt",
    title: "Uptime Monitor & Status Page",
    subtitle:
      "Eine Full-Stack-Anwendung zur Überwachung von Websites, zur Messung von Antwortzeiten und zur Darstellung einer professionellen Statusseite.",

    dashboardNav: "Dashboard",
    statusNav: "Statusseite",

    formEyebrow: "Neue Überwachung",
    formTitle: "Website zur Überwachung hinzufügen",
    formDescription:
      "Füge eine URL hinzu, um zu prüfen, ob die Website online oder offline ist.",
    siteNameLabel: "Name der Website",
    siteNamePlaceholder: "Beispiel: Mein Portfolio",
    siteUrlLabel: "Website-URL",
    siteUrlPlaceholder: "https://beispiel.de",
    submitButton: "Website hinzufügen",
    loadingButton: "Wird hinzugefügt...",
    requiredError: "Bitte den Namen der Website und die URL ausfüllen.",
    successMessage: "Website wurde erfolgreich hinzugefügt.",
    genericError: "Beim Hinzufügen der Website ist ein Fehler aufgetreten.",

    dashboardEyebrow: "Dashboard",
    dashboardTitle: "Überwachte Websites",
    dashboardDescription:
      "Liste der gespeicherten Websites mit Status, Verfügbarkeit und Antwortzeit.",
    refreshButton: "Aktualisieren",
    checkAllButton: "Alle prüfen",
    checkButton: "Prüfen",
    loadingMonitors: "Websites werden geladen...",
    emptyMonitors: "Derzeit wird keine Website überwacht.",
    tableName: "Website",
    tableStatus: "Status",
    tableUptime: "Uptime",
    tableResponseTime: "Durchschnitt",
    tableTotalChecks: "Prüfungen",
    tableLastChecked: "Letzte Prüfung",
    tableActions: "Aktionen",
    deleteButton: "Löschen",
    deleteError: "Diese Website konnte nicht gelöscht werden.",
    fetchError: "Die Statistiken konnten nicht geladen werden.",
    checkError: "Diese Website konnte nicht geprüft werden.",
    checkAllError: "Nicht alle Websites konnten geprüft werden.",

    publicStatusEyebrow: "Öffentlicher Status",
    publicStatusTitle: "Status der Dienste",
    publicStatusDescription:
      "Diese Seite zeigt den aktuellen Zustand der überwachten Websites, ihre Verfügbarkeit und die letzten Prüfungen.",
    globalStatus: "Gesamtstatus",
    onlineSites: "Online-Websites",
    averageUptime: "Durchschnittliche Verfügbarkeit"
  }
};

const t = computed(() => translations[language.value]);

const onlineCount = computed(() => {
  return monitors.value.filter((monitor) => monitor.currentStatus === "online").length;
});

const offlineCount = computed(() => {
  return monitors.value.filter((monitor) => monitor.currentStatus === "offline").length;
});

const averageUptime = computed(() => {
  const values = monitors.value
    .map((monitor) => monitor.uptimePercentage)
    .filter((value) => value !== null && value !== undefined);

  if (values.length === 0) return "-";

  const average = values.reduce((sum, value) => sum + value, 0) / values.length;

  return `${average.toFixed(2)} %`;
});

const overallStatusClass = computed(() => {
  if (monitors.value.length === 0) return "unknown";
  if (offlineCount.value > 0) return "offline";
  if (onlineCount.value === monitors.value.length) return "online";
  return "unknown";
});

const overallStatusText = computed(() => {
  if (monitors.value.length === 0) {
    return language.value === "fr" ? "Aucun service" : "Keine Dienste";
  }

  if (offlineCount.value > 0) {
    return language.value === "fr" ? "Incident détecté" : "Störung erkannt";
  }

  if (onlineCount.value === monitors.value.length) {
    return language.value === "fr"
      ? "Tous les services sont opérationnels"
      : "Alle Dienste sind betriebsbereit";
  }

  return language.value === "fr" ? "Statut inconnu" : "Status unbekannt";
});

async function fetchMonitorStats() {
  errorMessage.value = "";

  try {
    loading.value = true;

    const response = await api.get("/monitors/stats/all");
    monitors.value = response.data.data;
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || t.value.fetchError;
  } finally {
    loading.value = false;
  }
}

async function checkOneMonitor(id) {
  errorMessage.value = "";

  try {
    loading.value = true;

    await api.get(`/monitors/${id}/check`);
    await fetchMonitorStats();
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || t.value.checkError;
  } finally {
    loading.value = false;
  }
}

async function checkAllMonitors() {
  errorMessage.value = "";

  try {
    loading.value = true;

    await api.get("/monitors/check/all");
    await fetchMonitorStats();
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || t.value.checkAllError;
  } finally {
    loading.value = false;
  }
}

function handleMonitorCreated() {
  fetchMonitorStats();
}

onMounted(() => {
  fetchMonitorStats();
});
</script>

<style scoped>
.app {
  min-height: 100vh;
  color: #e5e7eb;
}

.hero {
  position: relative;
  overflow: hidden;
  padding: 24px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}

.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 64, 175, 0.45)),
    radial-gradient(circle at 78% 18%, rgba(59, 130, 246, 0.35), transparent 28%);
  pointer-events: none;
}

.topbar,
.hero-content {
  position: relative;
  max-width: 1180px;
  margin: 0 auto;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 14px 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: linear-gradient(135deg, #2563eb, #22c55e);
  color: white;
  font-weight: 900;
  box-shadow: 0 18px 40px rgba(37, 99, 235, 0.35);
}

.brand strong {
  display: block;
  color: white;
  font-size: 16px;
}

.brand span {
  display: block;
  color: #93c5fd;
  font-size: 13px;
  margin-top: 2px;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.language-switcher,
.view-switcher {
  display: flex;
  gap: 6px;
  background: rgba(2, 6, 23, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 999px;
  padding: 6px;
  backdrop-filter: blur(12px);
}

.language-switcher button,
.view-switcher button {
  padding: 9px 14px;
  background: transparent;
  border: none;
  border-radius: 999px;
  color: #cbd5e1;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
}

.language-switcher button.active,
.view-switcher button.active {
  background: #2563eb;
  color: white;
  box-shadow: 0 10px 30px rgba(37, 99, 235, 0.35);
}

.hero-content {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.55fr);
  gap: 32px;
  align-items: center;
  padding: 72px 0 64px;
}

.eyebrow {
  margin: 0 0 14px;
  color: #93c5fd;
  font-size: 13px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.16em;
}

h1 {
  margin: 0;
  max-width: 780px;
  color: #f8fafc;
  font-size: clamp(42px, 6vw, 76px);
  line-height: 0.95;
  letter-spacing: -0.06em;
}

.subtitle {
  max-width: 760px;
  margin: 24px 0 0;
  color: #cbd5e1;
  font-size: 19px;
  line-height: 1.75;
}

.hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 28px;
}

.hero-badges span {
  padding: 9px 13px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(147, 197, 253, 0.24);
  border-radius: 999px;
  color: #dbeafe;
  font-size: 13px;
  font-weight: 800;
}

.hero-panel {
  padding: 24px;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 28px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.38);
  backdrop-filter: blur(16px);
}

.hero-panel > span {
  display: block;
  color: #94a3b8;
  margin-bottom: 12px;
  font-weight: 700;
}

.hero-panel > strong {
  display: block;
  font-size: 24px;
  line-height: 1.25;
}

.hero-panel > strong.online {
  color: #86efac;
}

.hero-panel > strong.offline {
  color: #fca5a5;
}

.hero-panel > strong.unknown {
  color: #cbd5e1;
}

.hero-panel-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 24px;
}

.hero-panel-grid div {
  padding: 16px;
  background: rgba(2, 6, 23, 0.65);
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 18px;
}

.hero-panel-grid small {
  display: block;
  color: #94a3b8;
  margin-bottom: 8px;
}

.hero-panel-grid b {
  color: white;
  font-size: 20px;
}

.container {
  max-width: 1180px;
  margin: 0 auto;
  padding: 34px 24px 70px;
}

.global-error {
  margin-top: 18px;
  color: #fca5a5;
  background: rgba(127, 29, 29, 0.22);
  border: 1px solid rgba(252, 165, 165, 0.22);
  padding: 14px 16px;
  border-radius: 14px;
}

@media (max-width: 940px) {
  .topbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .top-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .hero-content {
    grid-template-columns: 1fr;
    padding: 48px 0;
  }
}

@media (max-width: 620px) {
  .hero {
    padding: 18px;
  }

  .view-switcher {
    border-radius: 18px;
    flex-wrap: wrap;
  }

  .language-switcher button,
  .view-switcher button {
    padding: 8px 11px;
  }

  .hero-panel-grid {
    grid-template-columns: 1fr;
  }
}
</style>