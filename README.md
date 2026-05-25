# Media Service

Service REST de gestion de médias (images et documents) — NestJS + React + PostgreSQL + Docker.

## Architecture

```
media-service/
├── apps/
│   ├── api/          # Backend NestJS (port 3000 conteneur / 3030 hôte)
│   └── web/          # Frontend React + Vite (port 80 conteneur / 8080 hôte)
├── uploads/
│   ├── images/       # Images converties en WebP
│   ├── documents/    # PDF, Word, CSV, TXT…
│   └── temp/         # Temporaire
├── ansible/          # Déploiement Ansible
├── docker-compose.yml
├── .env              # Dev local
└── .env.production   # Production VPS
```

## Démarrage rapide (développement)

### 1. Variables d'environnement

```bash
cp .env.example .env   # ou créer .env à la main
```

`.env` minimal :

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=media_service
CLIENT_ID=media-client-dev
UPLOADS_PATH=
```

### 2. PostgreSQL local

```bash
docker run -d \
  --name media-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=media_service \
  -p 5432:5432 \
  postgres:16-alpine
```

### 3. Backend API

```bash
cd apps/api
npm install
npm run start:dev
# → http://localhost:3000/api
# → Swagger UI  : http://localhost:3000/api/docs
# → Scalar docs : http://localhost:3000/api/scalar
```

### 4. Frontend

```bash
cd apps/web
npm install
npm run dev
# → http://localhost:5173
```

Le frontend lit `VITE_CLIENT_ID` depuis `apps/web/.env` :

```env
VITE_CLIENT_ID=media-client-dev
```

---

## Déploiement sur VPS (Ansible)

### Pré-requis

- Ansible installé sur votre machine (`pip install ansible`)
- Docker + Docker Compose installés sur le VPS
- Accès SSH root au VPS (port 8022)

### 1. Générer la clé SSH de déploiement

```bash
make key
```

Cette commande génère `ansible/.ssh/media_service_deploy` (clé privée, ignorée par git)
et affiche la clé publique à ajouter sur le VPS.

### 2. Ajouter la clé publique sur le VPS

```bash
ssh-copy-id -i ansible/.ssh/media_service_deploy.pub -p 8022 root@193.168.145.162
```

### 3. Configurer `.env.production`

```env
NODE_ENV=production
PORT=3000
DB_HOST=postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=CHANGEZ_MOI
DB_NAME=media_service
CLIENT_ID=CHANGEZ_MOI_UUID
UPLOADS_PATH=/app/uploads
```

### 4. Déployer

```bash
make deploy       # déploiement standard
make deploy-v     # avec sortie verbose
```

Le playbook Ansible :

1. Génère la clé SSH si absente (local)
2. Crée les répertoires `uploads/` sur le VPS
3. Synchronise les fichiers via rsync (exclut `node_modules`, `dist`, `uploads/`, `.env`, `.git`)
4. Copie `.env.production` avec permissions `600`
5. Lance `docker compose build` puis `docker compose up -d --remove-orphans`
6. Affiche l'état des conteneurs

> Les conteneurs existants **ne sont pas supprimés** — seuls les conteneurs modifiés sont recréés.

---

## Déploiement Docker manuel (sans Ansible)

```bash
# Sur le VPS, depuis /var/www/media-service
docker compose --env-file .env.production up -d --build
```

L'application est disponible sur le port `3030` du VPS (`http://VPS_IP:3030`).
Le frontend nginx proxifie `/api/*` vers l'API — un seul port d'entrée.

---

## Authentification

Toutes les routes API nécessitent le header `x-client-id` :

```
x-client-id: <valeur de CLIENT_ID dans .env>
```

---

## API REST

Base URL : `http://localhost:3000/api` (dev) ou `http://VPS_IP:3030/api` (prod)

| Méthode | Endpoint                  | Description                        |
|---------|---------------------------|------------------------------------|
| POST    | `/media/upload`           | Uploader un fichier                |
| POST    | `/media/upload/batch`     | Uploader plusieurs fichiers (≤ 20) |
| GET     | `/media`                  | Lister tous les fichiers           |
| GET     | `/media?type=IMAGE`       | Filtrer par type                   |
| GET     | `/media?visibility=PUBLIC`| Filtrer par visibilité             |
| GET     | `/media/:id`              | Récupérer un fichier               |
| PATCH   | `/media/:id`              | Modifier les métadonnées           |
| PUT     | `/media/:id/replace`      | Remplacer un fichier               |
| DELETE  | `/media/:id`              | Supprimer un fichier               |

### Exemple upload unique

```bash
curl -X POST http://localhost:3000/api/media/upload \
  -H "x-client-id: media-client-dev" \
  -F "file=@photo.jpg" \
  -F "visibility=PUBLIC" \
  -F "alt=Ma photo"
```

### Exemple upload batch

```bash
curl -X POST http://localhost:3000/api/media/upload/batch \
  -H "x-client-id: media-client-dev" \
  -F "files=@photo1.jpg" \
  -F "files=@photo2.png" \
  -F "visibility=PUBLIC"
```

### Réponse (un fichier)

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "originalName": "photo.jpg",
  "fileName": "550e8400.webp",
  "mimeType": "image/webp",
  "extension": "webp",
  "size": 45200,
  "url": "/uploads/images/550e8400.webp",
  "path": "/uploads/images/550e8400.webp",
  "type": "IMAGE",
  "visibility": "PUBLIC",
  "alt": "Ma photo",
  "createdAt": "2026-05-25T12:00:00.000Z"
}
```

---

## Documentation interactive

| URL                              | Description              |
|----------------------------------|--------------------------|
| `/api/docs`                      | Swagger UI               |
| `/api/scalar`                    | Scalar (interface moderne)|
| `/api/docs-json`                 | OpenAPI JSON             |

---

## Variables d'environnement

| Variable      | Défaut        | Description                              |
|---------------|---------------|------------------------------------------|
| PORT          | 3000          | Port de l'API                            |
| DB_HOST       | localhost     | Hôte PostgreSQL                          |
| DB_PORT       | 5432          | Port PostgreSQL                          |
| DB_USER       | postgres      | Utilisateur PostgreSQL                   |
| DB_PASSWORD   | postgres      | Mot de passe PostgreSQL                  |
| DB_NAME       | media_service | Nom de la base                           |
| CLIENT_ID     | —             | Clé d'accès API (`x-client-id` header)   |
| UPLOADS_PATH  | —             | Chemin absolu des uploads (Docker)        |

---

## Fonctionnalités

- Upload d'images (JPEG, PNG, GIF, WebP, SVG, BMP) → converties en WebP (qualité 85 %, max 2048 px)
- Upload de documents (PDF, Word, CSV, TXT)
- Upload batch (jusqu'à 20 fichiers en une requête)
- Gestion visibilité PUBLIC / PRIVATE
- Suppression physique + base de données
- Swagger UI + Scalar docs
- Frontend drag & drop avec galerie, filtres et barre de progression
- Schéma base de données créé automatiquement au démarrage (`synchronize: true`)
