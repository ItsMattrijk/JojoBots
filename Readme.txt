# 🎭 Collection de Bots Discord - JoJo's Bizarre Adventure

Collection complète de bots Discord thématiques inspirés de JoJo's Bizarre Adventure, chacun avec des fonctionnalités uniques.

---

## 🎵 **Echoes** - Bot Musical

### Description
Bot musical inspiré du Stand Echoes de Koichi Hirose. Permet de jouer de la musique YouTube dans les salons vocaux avec une interface thématique JoJo.

### Fonctionnalités
- 🎵 Lecture de musique YouTube (URL ou recherche)
- 📋 Système de queue avec gestion avancée
- ⏯️ Contrôles de lecture (pause, resume, skip, stop)
- 🔊 Réglage du volume
- ⚡ Système d'ACT (évolution du Stand)

### Dépendances à installer

npm install discord.js @discordjs/voice yt-search


### Fichiers requis
- `yt-dlp.exe` doit être placé dans le même dossier que le bot
- Télécharger depuis : https://github.com/yt-dlp/yt-dlp/releases

### Configuration
**⚠️ À modifier dans `echoes.js` :**
const TOKEN = 'VOTRE_TOKEN_ICI'; // Ligne 8


### Commandes
- `E!play <url/recherche>` ou `E!p` - Jouer une musique
- `E!skip` ou `E!s` - Passer la musique
- `E!stop` - Arrêter la musique
- `E!queue` ou `E!q` - Voir la file d'attente
- `E!pause` - Mettre en pause
- `E!resume` - Reprendre
- `E!volume <0-100>` - Changer le volume
- `E!nowplaying` ou `E!np` - Musique en cours
- `E!act <1/2/3>` - Changer l'ACT d'Echoes
- `E!help` - Afficher l'aide

---

## 💄 **Cinderella** - Bot Reaction Roles

### Description
Bot de gestion de rôles par réaction inspiré du Stand Cinderella d'Aya Tsuji. Permet aux utilisateurs d'obtenir des rôles en réagissant à des messages.

### Fonctionnalités
- ✨ Système de reaction roles automatique
- 🎭 Attribution/retrait de rôles par réactions
- 💬 Messages privés de confirmation dramatiques
- 📊 Sauvegarde persistante de la configuration
- 🎨 Interface thématique Cinderella

### Dépendances à installer

npm install discord.js


### Configuration
**⚠️ À modifier dans `cinderella.js` :**

const TOKEN = 'VOTRE_TOKEN_ICI'; // Ligne 113 (dernière ligne)


**Fichier généré automatiquement :**
- `reaction_roles.json` - Stocke la configuration des rôles

### Commandes (Préfixe : `C!`)
- `C!help` - Guide des commandes
- `C!setup` - Créer un message de reaction roles (Admin)
- `C!addrole <emoji> <@role>` - Ajouter un rôle (Admin)
- `C!roles` - Liste des rôles disponibles
- `C!clear` - Supprimer la configuration (Admin)

---

## 💚 **Gold Experience** - Bot de Niveaux

### Description
Bot de système de niveaux inspiré du Stand Gold Experience de Giorno Giovanna. Les utilisateurs gagnent de l'XP en envoyant des messages et débloquent des rangs.

### Fonctionnalités
- 📊 Système d'XP et de niveaux
- 🏆 Classement des membres
- 🎖️ Rangs de Stand progressifs
- 🌟 Récompenses "Création de vie"
- 💾 Sauvegarde automatique des données

### Dépendances à installer

npm install discord.js


### Configuration
**⚠️ À modifier dans `ge.js` :**

const TOKEN = 'VOTRE_TOKEN_ICI'; // Ligne 10


**Fichier généré automatiquement :**
- `goldexperience_data.json` - Données des utilisateurs

### Commandes (Préfixe : `GE!`)
- `GE!niveau [@utilisateur]` - Voir le niveau
- `GE!classement` - Top 10 du serveur
- `GE!rangs` - Liste des rangs disponibles
- `GE!creations` - Liste des récompenses
- `GE!aide` - Afficher l'aide

### Rangs disponibles
- Niveau 1-4 : 🥚 Nouvel Utilisateur
- Niveau 5-9 : 🌱 Stand Awakening
- Niveau 10-19 : ⚡ Manieur de Stand
- Niveau 20-29 : 💪 Utilisateur Expérimenté
- Niveau 30-39 : 🌟 Maître du Stand
- Niveau 40-49 : ✨ Stand Éveillé
- Niveau 50+ : 👑 Gold Experience Requiem

---

## 💰 **Harvest** - Bot d'Économie

### Description
Bot d'économie inspiré du Stand Harvest de Shigekiyo Yangu. Système complet de monnaie virtuelle, loterie et boutique.

### Fonctionnalités
- 💰 Gain automatique par message et vocal
- 🎰 Système de loterie
- 🛒 Boutique avec objets achetables
- 🎁 Récompenses quotidiennes
- 🏆 Classement des plus riches

### Dépendances à installer

npm install discord.js


### Configuration
**⚠️ À modifier dans `harvest.js` :**

const TOKEN = 'VOTRE_TOKEN_ICI'; // Ligne 148 (dernière ligne)


**Paramètres ajustables (lignes 4-6) :**

const EARN_PER_MESSAGE = 5;      // Gain par message
const MESSAGE_COOLDOWN = 60000;   // Cooldown en ms
const VOICE_EARN_RATE = 10;       // Gain par minute en vocal


### Commandes (Préfixe : `H!`)
- `H!argent` - Voir votre argent
- `H!loterie` - Jouer à la loterie (100🪙)
- `H!boutique` - Voir les objets
- `H!acheter <id>` - Acheter un objet
- `H!quotidien` - Récompense journalière
- `H!classement` - Top 10 des riches
- `H!aide` - Afficher l'aide

---

## 📖 **Heaven's Door** - Bot Tickets

### Description
Bot de système de tickets inspiré du Stand Heaven's Door de Rohan Kishibe. Gestion complète de tickets de support avec transcripts.

### Fonctionnalités
- 🎫 Création de tickets avec menu de sélection
- 📝 5 types de tickets différents
- 🔒 Système de permissions avancé
- 📄 Génération de transcripts
- 👥 Gestion des membres (add/remove)
- 📊 Logs automatiques

### Dépendances à installer

npm install discord.js

### Configuration
**⚠️ À modifier dans `hvd.js` :**

const TOKEN = 'VOTRE_TOKEN_ICI'; // Ligne 415 (dernière ligne)


**Configuration à ajuster (lignes 19-25) :**

const CONFIG = {
  PREFIX: 'HD!',
  TICKET_CATEGORY: 'Tickets',      // Nom de la catégorie
  SUPPORT_ROLE: 'Support',          // Nom du rôle support
  LOG_CHANNEL: 'tickets-logs',      // Canal de logs
  TRANSCRIPT_CHANNEL: 'tickets-transcripts' // Canal transcripts
};


### Commandes (Préfixe : `HD!`)
**Administrateur uniquement :**
- `HD!tickets` - Créer le message de tickets

**Dans un ticket :**
- `HD!close` - Fermer le ticket
- `HD!add @utilisateur` - Ajouter un membre
- `HD!remove @utilisateur` - Retirer un membre
- `HD!claim` - Prendre en charge le ticket

---

## 🔴 **King Crimson** - Bot de Logs

### Description
Bot de modération et logs inspiré du Stand King Crimson de Diavolo. Surveillance complète du serveur avec anti-raid.

### Fonctionnalités
- 📊 Logs automatiques (joins, leaves, messages, bans)
- 🛡️ Système anti-raid configurable
- 📝 Logs de modifications de messages
- 🚨 Détection d'activité suspecte
- 📈 Statistiques en temps réel

### Dépendances à installer

npm install discord.js


### Configuration
**⚠️ À modifier dans `kc.js` :**
```javascript
const CONFIG = {
    TOKEN: 'VOTRE_TOKEN_ICI',      // Ligne 14
    LOG_CHANNEL_ID: 'ID_SALON',    // Ligne 15
    ADMIN_ROLE_ID: 'ID_ROLE',      // Ligne 16
    MOD_ROLE_ID: 'ID_ROLE',        // Ligne 17
    ANTI_RAID: {
        enabled: true,
        joinThreshold: 5,           // Nombre de joins
        timeWindow: 10000,          // Fenêtre de temps (ms)
        action: 'kick'              // 'kick' ou 'ban'
    }
};
```

### Commandes (Préfixe : `KC!`)
- `KC!help` - Guide des commandes
- `KC!antiraid <on/off>` - Activer/désactiver (Staff)
- `KC!status` - Statut du bot (Staff)
- `KC!config` - Voir la configuration (Staff)

---

## 🕰️ **Made In Heaven** - Bot de Setup Serveur

### Description
Bot de configuration automatique inspiré du Stand Made In Heaven de Pucci. Configure un serveur JoJo complet en une seule commande.

### Fonctionnalités
- 🎭 Création automatique de 13+ rôles
- 🎨 20 rôles de couleurs (Stands)
- 📁 6 catégories thématiques
- 📢 30+ salons organisés
- 🛡️ Permissions pré-configurées

### Dépendances à installer

npm install discord.js


### Configuration
**⚠️ À modifier dans `mih.js` :**

const TOKEN = 'VOTRE_TOKEN_ICI'; // Ligne 10


### Commande (Admin uniquement)
- `!MadeInHeaven` - Configure automatiquement le serveur

### Structure créée
**Rôles :**
- 👑 Admin
- 🛡️ Modérateur
- 👤 Membre
- ⭐ Stand User
- 🌟-🌸 Rôles par Partie (1-9)
- 🎨 20 rôles de couleurs (Stands)

**Catégories :**
- 📢 ACCUEIL (5 salons)
- 💬 GÉNÉRAL (5 salons)
- ⭐ PARTIES JOJO (9 salons)
- 🎯 STANDS & THÉORIES (4 salons)
- 🎪 DIVERTISSEMENT (3 salons)
- ⚙️ STAFF (2 salons)

---

## 📋 Installation Générale

### Prérequis
- Node.js v16.9.0 ou supérieur
- npm ou yarn
- Un bot Discord (créé sur https://discord.com/developers/applications)

### Étapes d'installation

1. **Créer un bot Discord**
   - Aller sur https://discord.com/developers/applications
   - Créer une nouvelle application
   - Aller dans "Bot" et créer un bot
   - Copier le token
   - Activer les "Privileged Gateway Intents" nécessaires :
     - PRESENCE INTENT
     - SERVER MEMBERS INTENT
     - MESSAGE CONTENT INTENT

2. **Inviter le bot**
   - Aller dans "OAuth2" > "URL Generator"
   - Sélectionner "bot"
   - Sélectionner les permissions nécessaires (Administrator recommandé pour simplifier)
   - Copier l'URL et inviter le bot sur votre serveur

3. **Installer les dépendances**

   npm install discord.js @discordjs/voice yt-search

4. **Configurer le token**
   - Remplacer `'VOTRE_TOKEN_ICI'` par votre vrai token dans chaque bot

5. **Lancer le bot**

   node nom_du_fichier.js

---
## 🐛 Dépannage

### Le bot ne se connecte pas
- Vérifier que le token est correct
- Vérifier que les intents sont activés
- Vérifier la connexion internet

### Les commandes ne fonctionnent pas
- Vérifier les permissions du bot
- Vérifier que le préfixe est correct
- Consulter les logs dans la console


---

## 📝 Notes Importantes

1. **Echoes** : Nécessite `yt-dlp.exe` dans le même dossier
2. **Heaven's Door** : Créer les salons de logs avant utilisation
3. **King Crimson** : Configurer les IDs de salons et rôles
4. **Made In Heaven** : Utiliser sur un serveur vide pour meilleurs résultats

---

## 🤝 Support

Pour toute question ou problème :
1. Vérifier la configuration
2. Consulter les logs dans la console
3. Vérifier les permissions du bot
4. Relire la documentation

---

## 📜 Licence

Ces bots sont inspirés de l'univers de **JoJo's Bizarre Adventure** créé par Hirohiko Araki.
Développés à des fins éducatives et de divertissement.

