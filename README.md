<p align="center"><img src="public/logo.svg" width="96" alt="Logo Agenda"></p>

# Agenda

**Toutes vos dates au même endroit, y compris celles des autres applications hébergées par Triviae.**

## Fonctionnalités

- Vue semaine ou mois, avec un créneau horaire par élément.
- Éléments à faire, déplaçables et modifiables depuis le volet du jour.
- Liens avec les applications qui fournissent leurs dates via Triviae.

## Aperçu

*Captures réalisées avec des données de démonstration.*

### Semaine en cours

![Semaine en cours](docs/captures/accueil.png)

### Applications liées

![Applications liées](docs/captures/applications.png)

### Sur téléphone

<p align="center"><img src="docs/captures/mobile.png" width="300" alt="Agenda sur téléphone"></p>

## Démarrage

```bash
npm install
npm run db:push
npm run dev
```

Avant `db:push`, créez un fichier `.env` contenant `DATABASE_URL="file:./dev.db"`.

| Commande | Action |
| --- | --- |
| `npm run postinstall` | `prisma generate` |
| `npm run dev` | `next dev` |
| `npm run build` | `prisma generate && next build` |
| `npm run start` | `next start` |
| `npm run db:push` | `prisma db push` |
