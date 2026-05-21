# Uptime Monitor & Status Page

[EN English](README.md) | [🇫🇷 Français](README.fr.md) | [🇩🇪 Deutsch](README.de.md)

---

## Présentation

**Uptime Monitor & Status Page** est une application full-stack de monitoring permettant de surveiller des sites web, vérifier leur disponibilité, mesurer leur temps de réponse, enregistrer l’historique des vérifications et afficher une page de statut publique.

L’application contient un dashboard d’administration ainsi qu’une page de statut publique. L’interface utilisateur est bilingue en français et en allemand.

Ce projet a été développé comme projet portfolio afin de démontrer des compétences en développement full-stack et DevOps, notamment la création d’API, la persistance des données, la dockerisation et l’intégration frontend/backend.

---

## Fonctionnalités

- Ajouter des sites web à surveiller
- Vérifier si un site est en ligne ou hors ligne
- Mesurer le temps de réponse
- Enregistrer l’historique des vérifications
- Calculer le taux d’uptime
- Afficher l’état global des services
- Afficher une page de statut publique
- Interface bilingue : français et allemand
- API REST avec Node.js et Express
- Persistance des données avec SQLite
- Configuration Docker et Docker Compose
- Conteneur frontend basé sur Nginx

---

## Technologies utilisées

### Frontend

- Vue.js
- Vite
- Axios
- CSS responsive moderne

### Backend

- Node.js
- Express
- SQLite
- Axios
- API REST

### DevOps

- Docker
- Docker Compose
- Nginx
- Git / GitHub

---

## Structure du projet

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

## Installation locale

### 1. Cloner le projet

```bash
git clone https://github.com/bleriotwafo/uptime-monitor-status-page.git
cd uptime-monitor-status-page
```

### 2. Lancer le backend

```bash
cd backend
npm install
npm run dev
```

Le backend démarre sur :

```txt
http://localhost:5000
```

Vérification du backend :

```txt
http://localhost:5000/health
```

---

### 3. Lancer le frontend

Dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

Le frontend démarre sur :

```txt
http://localhost:5173
```

---

## Lancer avec Docker

Depuis la racine du projet :

```bash
docker compose up --build
```

Frontend :

```txt
http://localhost:5173
```

Backend :

```txt
http://localhost:5000/health
```

Arrêter les conteneurs :

```bash
docker compose down
```

---

## Variables d’environnement

Backend :

```env
PORT=5000
```

Frontend :

```env
VITE_API_URL=http://localhost:5000/api
```

Des fichiers d’exemple sont disponibles :

```txt
backend/.env.example
frontend/.env.example
```

---

## Endpoints principaux de l’API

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

## Exemple d’utilisation

1. Ouvrir l’application dans le navigateur.
2. Ajouter un site web à surveiller.
3. Cliquer sur **Vérifier** pour tester un site précis.
4. Cliquer sur **Vérifier tous** pour contrôler tous les sites.
5. Consulter le dashboard pour voir le statut, le temps de réponse et le taux d’uptime.
6. Ouvrir la page de statut publique pour afficher une vue plus simple destinée aux visiteurs.

---

## Objectif du projet

L’objectif de ce projet est de montrer la capacité à créer une application web complète, depuis le backend jusqu’au frontend, avec une API REST, une base de données persistante, une interface moderne et une configuration Docker prête à l’emploi.

Ce projet démontre des compétences en :

- développement full-stack ;
- création d’API REST ;
- gestion de base de données ;
- monitoring applicatif ;
- dockerisation ;
- intégration frontend/backend ;
- conception d’interface bilingue.

---

## Auteur

**Bleriot Wafo**

Projet portfolio pour démontrer des compétences en développement full-stack et DevOps.

---

## Licence

Ce projet est publié sous la [licence MIT](LICENSE).