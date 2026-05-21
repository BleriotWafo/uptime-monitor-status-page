<template>
  <section class="dashboard-card">
    <div class="dashboard-header">
      <div>
        <p class="eyebrow">{{ t.dashboardEyebrow }}</p>
        <h2>{{ t.dashboardTitle }}</h2>
        <p>{{ t.dashboardDescription }}</p>
      </div>

      <div class="header-actions">
        <button class="primary-action" @click="$emit('check-all')">
          {{ t.checkAllButton }}
        </button>

        <button class="secondary-action" @click="$emit('refresh')">
          {{ t.refreshButton }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="state-box">
      <div class="loader"></div>
      <span>{{ t.loadingMonitors }}</span>
    </div>

    <div v-else-if="monitors.length === 0" class="state-box">
      <span>{{ t.emptyMonitors }}</span>
    </div>

    <div v-else class="monitor-list">
      <article
        v-for="monitor in monitors"
        :key="monitor.monitorId"
        class="monitor-card"
      >
        <div class="monitor-main">
          <div class="site-icon">
            {{ getInitial(monitor.name) }}
          </div>

          <div>
            <h3>{{ monitor.name }}</h3>
            <a :href="monitor.url" target="_blank" rel="noopener noreferrer">
              {{ monitor.url }}
            </a>
          </div>
        </div>

        <div class="monitor-metrics">
          <div class="metric status-metric">
            <span>{{ t.tableStatus }}</span>
            <strong>
              <span class="status-badge" :class="getStatusClass(monitor.currentStatus)">
                {{ formatStatus(monitor.currentStatus) }}
              </span>
            </strong>
          </div>

          <div class="metric">
            <span>{{ t.tableUptime }}</span>
            <strong>{{ formatUptime(monitor.uptimePercentage) }}</strong>
          </div>

          <div class="metric">
            <span>{{ t.tableResponseTime }}</span>
            <strong>
              {{ monitor.averageResponseTime ? monitor.averageResponseTime + " ms" : "-" }}
            </strong>
          </div>

          <div class="metric">
            <span>{{ t.tableTotalChecks }}</span>
            <strong>{{ monitor.totalChecks }}</strong>
          </div>

          <div class="metric wide">
            <span>{{ t.tableLastChecked }}</span>
            <strong>{{ formatDate(monitor.lastChecked) }}</strong>
          </div>
        </div>

        <div class="monitor-actions">
          <button class="check-button" @click="$emit('check-one', monitor.monitorId)">
            {{ t.checkButton }}
          </button>

          <button class="delete-button" @click="deleteMonitor(monitor.monitorId)">
            {{ t.deleteButton }}
          </button>
        </div>
      </article>
    </div>

    <p v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </p>
  </section>
</template>

<script setup>
import { ref } from "vue";
import api from "../services/api";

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

const emit = defineEmits(["refresh", "check-one", "check-all"]);

const errorMessage = ref("");

function getInitial(name) {
  if (!name) return "U";
  return name.trim().charAt(0).toUpperCase();
}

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

async function deleteMonitor(id) {
  errorMessage.value = "";

  try {
    await api.delete(`/monitors/${id}`);
    emit("refresh");
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || props.t.deleteError;
  }
}
</script>

<style scoped>
.dashboard-card {
  margin-top: 26px;
  position: relative;
  overflow: hidden;
  background:
    linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.84)),
    radial-gradient(circle at top left, rgba(37, 99, 235, 0.14), transparent 34%);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 28px;
  padding: 30px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.28);
}

.dashboard-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 26px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #93c5fd;
  font-size: 13px;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

h2 {
  margin: 0;
  color: #f8fafc;
  font-size: 30px;
  letter-spacing: -0.04em;
}

p {
  margin: 10px 0 0;
  max-width: 680px;
  color: #cbd5e1;
  line-height: 1.7;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.primary-action,
.secondary-action,
.check-button,
.delete-button {
  border: none;
  border-radius: 15px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
}

.primary-action {
  padding: 12px 17px;
  background: linear-gradient(135deg, #059669, #16a34a);
  color: white;
  box-shadow: 0 18px 45px rgba(22, 163, 74, 0.24);
}

.secondary-action {
  padding: 12px 17px;
  background: rgba(37, 99, 235, 0.16);
  color: #bfdbfe;
  border: 1px solid rgba(147, 197, 253, 0.22);
}

.state-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 22px;
  background: rgba(2, 6, 23, 0.58);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 20px;
  color: #cbd5e1;
  font-weight: 700;
}

.loader {
  width: 18px;
  height: 18px;
  border: 3px solid rgba(147, 197, 253, 0.22);
  border-top-color: #60a5fa;
  border-radius: 999px;
  animation: spin 0.8s linear infinite;
}

.monitor-list {
  display: grid;
  gap: 16px;
}

.monitor-card {
  display: grid;
  grid-template-columns: minmax(220px, 1.25fr) minmax(420px, 2fr) auto;
  gap: 22px;
  align-items: center;
  padding: 20px;
  background:
    linear-gradient(135deg, rgba(2, 6, 23, 0.7), rgba(15, 23, 42, 0.86));
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 24px;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background 0.2s ease;
}

.monitor-card:hover {
  transform: translateY(-2px);
  border-color: rgba(147, 197, 253, 0.28);
  background:
    linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.86));
}

.monitor-main {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
}

.site-icon {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 48px;
  height: 48px;
  border-radius: 17px;
  background: linear-gradient(135deg, #2563eb, #0f766e);
  color: white;
  font-size: 20px;
  font-weight: 900;
  box-shadow: 0 14px 36px rgba(37, 99, 235, 0.24);
}

h3 {
  margin: 0 0 7px;
  color: #f8fafc;
  font-size: 18px;
  letter-spacing: -0.02em;
}

a {
  display: block;
  max-width: 340px;
  overflow: hidden;
  color: #93c5fd;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-decoration: none;
  font-size: 14px;
}

a:hover {
  text-decoration: underline;
}

.monitor-metrics {
  display: grid;
  grid-template-columns: 1.1fr 0.8fr 1fr 0.7fr 1.4fr;
  gap: 10px;
}

.metric {
  min-height: 68px;
  padding: 13px 14px;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 18px;
}

.metric span {
  display: block;
  margin-bottom: 8px;
  color: #94a3b8;
  font-size: 12px;
  font-weight: 800;
}

.metric strong {
  display: block;
  color: #f8fafc;
  font-size: 15px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 7px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 900;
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

.monitor-actions {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.check-button {
  padding: 10px 13px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: white;
}

.delete-button {
  padding: 10px 13px;
  background: rgba(127, 29, 29, 0.8);
  color: #fecaca;
  border: 1px solid rgba(252, 165, 165, 0.18);
}

.error-message {
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 16px;
  color: #fecaca;
  background: rgba(127, 29, 29, 0.22);
  border: 1px solid rgba(252, 165, 165, 0.22);
  font-weight: 700;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1180px) {
  .monitor-card {
    grid-template-columns: 1fr;
  }

  .monitor-actions {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .monitor-metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  a {
    max-width: 100%;
  }
}

@media (max-width: 760px) {
  .dashboard-card {
    padding: 22px;
    border-radius: 22px;
  }

  .dashboard-header {
    flex-direction: column;
  }

  .header-actions {
    justify-content: flex-start;
  }

  .monitor-metrics {
    grid-template-columns: 1fr;
  }

  .monitor-actions {
    flex-direction: column;
  }

  .check-button,
  .delete-button,
  .primary-action,
  .secondary-action {
    width: 100%;
  }

  h2 {
    font-size: 25px;
  }
}
</style>