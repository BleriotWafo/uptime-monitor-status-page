<template>
  <form class="form-card" @submit.prevent="submitForm">
    <div class="form-header">
      <div class="icon-box">+</div>

      <div>
        <p class="eyebrow">{{ t.formEyebrow }}</p>
        <h2>{{ t.formTitle }}</h2>
        <p>{{ t.formDescription }}</p>
      </div>
    </div>

    <div class="form-grid">
      <div class="form-group">
        <label for="name">{{ t.siteNameLabel }}</label>
        <input
          id="name"
          v-model="name"
          type="text"
          :placeholder="t.siteNamePlaceholder"
        />
      </div>

      <div class="form-group">
        <label for="url">{{ t.siteUrlLabel }}</label>
        <input
          id="url"
          v-model="url"
          type="url"
          :placeholder="t.siteUrlPlaceholder"
        />
      </div>

      <button type="submit" :disabled="loading">
        {{ loading ? t.loadingButton : t.submitButton }}
      </button>
    </div>

    <p v-if="successMessage" class="success-message">
      {{ successMessage }}
    </p>

    <p v-if="errorMessage" class="error-message">
      {{ errorMessage }}
    </p>
  </form>
</template>

<script setup>
import { ref } from "vue";
import api from "../services/api";

const props = defineProps({
  t: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(["monitor-created"]);

const name = ref("");
const url = ref("");
const loading = ref(false);
const successMessage = ref("");
const errorMessage = ref("");

async function submitForm() {
  successMessage.value = "";
  errorMessage.value = "";

  if (!name.value || !url.value) {
    errorMessage.value = props.t.requiredError;
    return;
  }

  try {
    loading.value = true;

    const response = await api.post("/monitors", {
      name: name.value,
      url: url.value
    });

    successMessage.value = props.t.successMessage;

    emit("monitor-created", response.data.data);

    name.value = "";
    url.value = "";
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message || props.t.genericError;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.form-card {
  position: relative;
  overflow: hidden;
  background:
    linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.82)),
    radial-gradient(circle at top right, rgba(37, 99, 235, 0.18), transparent 34%);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 28px;
  padding: 30px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.28);
}

.form-card::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 28px;
  pointer-events: none;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.form-header {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 26px;
}

.icon-box {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  width: 52px;
  height: 52px;
  border-radius: 18px;
  background: linear-gradient(135deg, #2563eb, #22c55e);
  color: white;
  font-size: 30px;
  font-weight: 900;
  box-shadow: 0 18px 45px rgba(37, 99, 235, 0.32);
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
  font-size: 28px;
  letter-spacing: -0.03em;
}

p {
  margin: 10px 0 0;
  color: #cbd5e1;
  line-height: 1.7;
}

.form-grid {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1.35fr auto;
  gap: 16px;
  align-items: end;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

label {
  color: #dbeafe;
  font-size: 14px;
  font-weight: 800;
}

input {
  width: 100%;
  height: 50px;
  padding: 0 15px;
  background: rgba(2, 6, 23, 0.74);
  border: 1px solid rgba(148, 163, 184, 0.24);
  border-radius: 16px;
  color: #f8fafc;
  font-size: 15px;
  outline: none;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}

input::placeholder {
  color: #64748b;
}

input:focus {
  background: rgba(2, 6, 23, 0.92);
  border-color: rgba(96, 165, 250, 0.9);
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.16);
}

button {
  height: 50px;
  padding: 0 20px;
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  border: none;
  border-radius: 16px;
  color: white;
  font-size: 15px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 18px 45px rgba(37, 99, 235, 0.28);
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.success-message,
.error-message {
  position: relative;
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 16px;
  font-weight: 700;
}

.success-message {
  color: #bbf7d0;
  background: rgba(22, 101, 52, 0.22);
  border: 1px solid rgba(134, 239, 172, 0.22);
}

.error-message {
  color: #fecaca;
  background: rgba(127, 29, 29, 0.22);
  border: 1px solid rgba(252, 165, 165, 0.22);
}

@media (max-width: 980px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  button {
    width: 100%;
  }
}

@media (max-width: 620px) {
  .form-card {
    padding: 22px;
    border-radius: 22px;
  }

  .form-header {
    flex-direction: column;
  }

  h2 {
    font-size: 24px;
  }
}
</style>