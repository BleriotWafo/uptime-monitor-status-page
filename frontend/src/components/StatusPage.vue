<template>
  <section class="status-page">
    <div class="status-hero">
      <div>
        <p class="eyebrow">{{ t.publicStatusEyebrow }}</p>
        <h2>{{ t.publicStatusTitle }}</h2>
        <p>{{ t.publicStatusDescription }}</p>
      </div>

      <button class="check-button" @click="$emit('check-all')">
        {{ t.checkAllButton }}
      </button>
    </div>

    <div class="summary-grid">
      <div class="summary-card">
        <span>{{ t.globalStatus }}</span>
        <strong :class="overallStatusClass">
          {{ overallStatusText }}
        </strong>
      </div>

      <div class="summary-card">
        <span>{{ t.onlineSites }}</span>
        <strong>{{ onlineCount }} / {{ monitors.length }}</strong>
      </div>

      <div class="summary-card">
        <span>{{ t.averageUptime }}</span>
        <strong>{{ averageUptime }}</strong>
      </div>
    </div>

    <div v-if="loading" class="state-box">
      {{ t.loadingMonitors }}
    </div>

    <div v-else-if="monitors.length === 0" class="state-box">
      {{ t.emptyMonitors }}
    </div>

    <div v-else class="status-list">
      <article
        v-for="monitor in monitors"
        :key="monitor.monitorId"
        class="status-item"
      >
        <div>
          <h3>{{ monitor.name }}</h3>
          <a :href="monitor.url" target="_blank" rel="noopener noreferrer">
            {{ monitor.url }}
          </a>
        </div>

        <div class="status-details">
          <span class="status-badge" :class="getStatusClass(monitor.currentStatus)">
            {{ formatStatus(monitor.currentStatus) }}
          </span>

          <div class="mini-info">
            <span>{{ t.tableUptime }}</span>
            <strong>{{ formatUptime(monitor.uptimePercentage) }}</strong>
          </div>

          <div class="mini-info">
            <span>{{ t.tableResponseTime }}</span>
            <strong>
              {{ monitor.averageResponseTime ? monitor.averageResponseTime + " ms" : "-" }}
            </strong>
          </div>

          <div class="mini-info">
            <span>{{ t.tableLastChecked }}</span>
            <strong>{{ formatDate(monitor.lastChecked) }}</strong>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  t: {
    type: Object,
    required: true
  },
  monitors: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  language: {
    type: String,
    required: true
  }
});

defineEmits(["check-all"]);

const onlineCount = computed(() => {
  return props.monitors.filter((monitor) => monitor.currentStatus === "online").length;
});

const offlineCount = computed(() => {
  return props.monitors.filter((monitor) => monitor.currentStatus === "offline").length;
});

const overallStatusClass = computed(() => {
  if (props.monitors.length === 0) return "unknown";
  if (offlineCount.value > 0) return "offline";
  if (onlineCount.value === props.monitors.length) return "online";
  return "unknown";
});

const overallStatusText = computed(() => {
  if (props.monitors.length === 0) {
    return props.language === "fr" ? "Aucun service" : "Keine Dienste";
  }

  if (offlineCount.value > 0) {
    return props.language === "fr"
      ? "Incident détecté"
      : "Störung erkannt";
  }

  if (onlineCount.value === props.monitors.length) {
    return props.language === "fr"
      ? "Tous les services sont opérationnels"
      : "Alle Dienste sind betriebsbereit";
  }

  return props.language === "fr" ? "Statut inconnu" : "Status unbekannt";
});

const averageUptime = computed(() => {
  const values = props.monitors
    .map((monitor) => monitor.uptimePercentage)
    .filter((value) => value !== null && value !== undefined);

  if (values.length === 0) return "-";

  const average =
    values.reduce((sum, value) => sum + value, 0) / values.length;

  return `${average.toFixed(2)} %`;
});

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleString(
    props.language === "fr" ? "fr-FR" : "de-DE"
  );
}

function formatStatus(status) {
  if (status === "online") {
    return props.language === "fr" ? "En ligne" : "Online";
  }

  if (status === "offline") {
    return props.language === "fr" ? "Hors ligne" : "Offline";
  }

  return props.language === "fr" ? "Inconnu" : "Unbekannt";
}

function getStatusClass(status) {
  if (status === "online") return "online";
  if (status === "offline") return "offline";
  return "unknown";
}

function formatUptime(value) {
  if (value === null || value === undefined) return "-";
  return `${value} %`;
}
</script>

<style scoped>
.status-page {
  margin-top: 24px;
}

.status-hero {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  align-items: flex-start;
  background: #111827;
  border: 1px solid #1f2937;
  border-radius: 18px;
  padding: 28px;
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.25);
}

.eyebrow {
  margin: 0 0 8px;
  color: #93c5fd;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

h2 {
  margin: 0;
  font-size: 30px;
}

p {
  color: #cbd5e1;
  line-height: 1.6;
}

.check-button {
  padding: 12px 16px;
  background: #059669;
  border: none;
  border-radius: 12px;
  color: white;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.summary-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr;
  gap: 18px;
  margin-top: 24px;
}

.summary-card {
  background: #111827;
  border: 1px solid #1f2937;
  border-radius: 18px;
  padding: 22px;
}

.summary-card span {
  display: block;
  color: #94a3b8;
  margin-bottom: 10px;
}

.summary-card strong {
  color: #e5e7eb;
  font-size: 22px;
}

.summary-card strong.online {
  color: #86efac;
}

.summary-card strong.offline {
  color: #fca5a5;
}

.summary-card strong.unknown {
  color: #cbd5e1;
}

.state-box {
  margin-top: 24px;
  padding: 22px;
  background: #020617;
  border: 1px solid #334155;
  border-radius: 14px;
  color: #cbd5e1;
}

.status-list {
  display: grid;
  gap: 16px;
  margin-top: 24px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  background: #111827;
  border: 1px solid #1f2937;
  border-radius: 18px;
  padding: 22px;
}

.status-item h3 {
  margin: 0 0 8px;
  font-size: 20px;
}

a {
  color: #93c5fd;
  text-decoration: none;
  font-size: 14px;
}

a:hover {
  text-decoration: underline;
}

.status-details {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 7px 11px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 800;
}

.status-badge.online {
  background: rgba(22, 163, 74, 0.18);
  color: #86efac;
  border: 1px solid rgba(134, 239, 172, 0.35);
}

.status-badge.offline {
  background: rgba(220, 38, 38, 0.18);
  color: #fca5a5;
  border: 1px solid rgba(252, 165, 165, 0.35);
}

.status-badge.unknown {
  background: rgba(148, 163, 184, 0.16);
  color: #cbd5e1;
  border: 1px solid rgba(203, 213, 225, 0.25);
}

.mini-info {
  min-width: 110px;
}

.mini-info span {
  display: block;
  color: #94a3b8;
  font-size: 12px;
  margin-bottom: 4px;
}

.mini-info strong {
  color: #e5e7eb;
  font-size: 14px;
}

@media (max-width: 900px) {
  .summary-grid {
    grid-template-columns: 1fr;
  }

  .status-item {
    flex-direction: column;
  }

  .status-details {
    justify-content: flex-start;
  }
}

@media (max-width: 760px) {
  .status-hero {
    flex-direction: column;
  }
}
</style>