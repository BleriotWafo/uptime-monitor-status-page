# Uptime Monitor & Status Page

[EN English](README.md) | [🇫🇷 Français](README.fr.md) | [🇩🇪 Deutsch](README.de.md)

---

## Überblick

**Uptime Monitor & Status Page** ist eine Full-Stack-Monitoring-Anwendung, mit der Websites überwacht, auf Verfügbarkeit geprüft, Antwortzeiten gemessen, Prüfverläufe gespeichert und eine öffentliche Statusseite angezeigt werden können.

Die Anwendung enthält ein Administrations-Dashboard sowie eine öffentliche Statusseite. Die Benutzeroberfläche ist zweisprachig auf Französisch und Deutsch verfügbar.

Dieses Projekt wurde als Portfolio-Projekt entwickelt, um Kenntnisse in Full-Stack-Entwicklung und DevOps zu zeigen, insbesondere API-Entwicklung, Datenpersistenz, Dockerisierung und die Verbindung von Frontend und Backend.

---

## Funktionen

- Websites zur Überwachung hinzufügen
- Prüfen, ob eine Website online oder offline ist
- Antwortzeit messen
- Prüfverlauf speichern
- Uptime-Prozentsatz berechnen
- Gesamtstatus der Dienste anzeigen
- Öffentliche Statusseite anzeigen
- Zweisprachige Oberfläche: Französisch und Deutsch
- REST API mit Node.js und Express
- Datenpersistenz mit SQLite
- Docker- und Docker-Compose-Konfiguration
- Frontend-Container mit Nginx

---

## Verwendete Technologien

### Frontend

- Vue.js
- Vite
- Axios
- Responsives modernes CSS

### Backend

- Node.js
- Express
- SQLite
- Axios
- REST API

### DevOps

- Docker
- Docker Compose
- Nginx
- Git / GitHub

---

## Projektstruktur

```txt
uptime-monitor-status-page/
├── backend/
│   ├── src/
│   │   ├── database/
│   │   │   └── db.js
│   │   ├── routes/
│   │   │   └── monitors.routes.js
│   │   ├── services/
│   │   │   └── checker.service.js
│   │   └── server.js
│   ├── data/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MonitorForm.vue
│   │   │   ├── MonitorTable.vue
│   │   │   └── StatusPage.vue
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.vue
│   │   └── style.css
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .dockerignore
│   ├── package.json
│   └── .env.example
│
├── docker-compose.yml
├── README.md
├── README.fr.md
├── README.de.md
└── .gitignore
```

---

## Lokale Installation

### 1. Repository klonen

```bash
git clone https://github.com/bleriotwafo/uptime-monitor-status-page.git
cd uptime-monitor-status-page

---

### 2. Backend starten

```bash
cd backend
npm install
npm run dev
```

Das Backend läuft unter:

```txt
http://localhost:5000
```

Backend prüfen:

```txt
http://localhost:5000/health
```

---

### 3. Frontend starten

In einem zweiten Terminal:

```bash
cd frontend
npm install
npm run dev
```

Das Frontend läuft unter:

```txt
http://localhost:5173
```

---

## Mit Docker starten

Im Hauptordner des Projekts:

```bash
docker compose up --build
```

Frontend:

```txt
http://localhost:5173
```

Backend:

```txt
http://localhost:5000/health
```

Container stoppen:

```bash
docker compose down
```

---

## Umgebungsvariablen

Backend:

```env
PORT=5000
```

Frontend:

```env
VITE_API_URL=http://localhost:5000/api
```

Beispieldateien sind vorhanden:

```txt
backend/.env.example
frontend/.env.example
```

---

## Wichtige API-Endpunkte

```txt
GET    /health
GET    /api/monitors
POST   /api/monitors
DELETE /api/monitors/:id
GET    /api/monitors/:id/check
GET    /api/monitors/check/all
GET    /api/monitors/:id/history
GET    /api/monitors/:id/uptime
GET    /api/monitors/stats/all
```

---

## Beispielhafte Nutzung

1. Anwendung im Browser öffnen.
2. Eine Website zur Überwachung hinzufügen.
3. Auf **Prüfen** klicken, um eine bestimmte Website zu testen.
4. Auf **Alle prüfen** klicken, um alle gespeicherten Websites zu kontrollieren.
5. Im Dashboard Status, Antwortzeit und Uptime anzeigen.
6. Die öffentliche Statusseite öffnen, um eine vereinfachte Besucheransicht zu sehen.


```

## Ziel des Projekts

Ziel dieses Projekts ist es, eine vollständige Webanwendung zu erstellen, die Backend, Frontend, REST API, persistente Datenbank, moderne Benutzeroberfläche und Docker-Konfiguration miteinander verbindet.

Das Projekt demonstriert Kenntnisse in:

- Full-Stack-Entwicklung;
- Erstellung von REST APIs;
- Datenbankverwaltung;
- Anwendungsmonitoring;
- Dockerisierung;
- Frontend/Backend-Integration;
- Gestaltung einer zweisprachigen Benutzeroberfläche.

---

## Autor

**Bleriot Wafo**

Portfolio-Projekt zur Demonstration von Full-Stack- und DevOps-Kenntnissen.

---

## Lizenz

Dieses Projekt steht unter der [MIT-Lizenz](LICENSE).