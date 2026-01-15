// Gold Experience - Bot Discord de Niveaux
// Thème: Stand de Giorno Giovanna (JJBA Part 5)

const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const PREFIX = 'GE!';

// ⚠️ IMPORTANT: Remplace par ton token Discord
const TOKEN = 'Ton_Token_Ici'; // Remplace par ton token Discord

// Initialisation du client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// Système de stockage des données
let userData = {};

// Charger les données
function loadData() {
    try {
        if (fs.existsSync('./goldexperience_data.json')) {
            userData = JSON.parse(fs.readFileSync('./goldexperience_data.json', 'utf8'));
        }
    } catch (error) {
        console.error('❌ Erreur lors du chargement des données:', error);
        userData = {};
    }
}

// Sauvegarder les données
function saveData() {
    try {
        fs.writeFileSync('./goldexperience_data.json', JSON.stringify(userData, null, 2));
    } catch (error) {
        console.error('❌ Erreur lors de la sauvegarde:', error);
    }
}

// Calculer l'XP nécessaire pour le prochain niveau
function calculateXpForNextLevel(level) {
    return Math.floor(100 * Math.pow(1.5, level));
}

// Obtenir le rang de Stand selon le niveau
function getStandRank(level) {
    if (level >= 50) return { name: '👑 Gold Experience Requiem', color: 0xFFD700 };
    if (level >= 40) return { name: '✨ Stand Éveillé', color: 0xFFA500 };
    if (level >= 30) return { name: '🌟 Maître du Stand', color: 0xFF8C00 };
    if (level >= 20) return { name: '💪 Utilisateur Expérimenté', color: 0x9370DB };
    if (level >= 10) return { name: '⚡ Manieur de Stand', color: 0x4169E1 };
    if (level >= 5) return { name: '🌱 Stand Awakening', color: 0x32CD32 };
    return { name: '🥚 Nouvel Utilisateur', color: 0x808080 };
}

// Obtenir la récompense de création de vie
function getLifeCreationReward(level) {
    if (level >= 50) return '👑 Requiem Éternel';
    if (level >= 40) return '✨ Création Divine';
    if (level >= 30) return '🦋 Papillon Doré';
    if (level >= 20) return '🌿 Arbre de Vie';
    if (level >= 15) return '🐢 Tortue (Coco Jumbo)';
    if (level >= 10) return '🦂 Scorpion';
    if (level >= 5) return '🐍 Serpent';
    return '🦎 Grenouille';
}

// Ajouter de l'XP à un utilisateur
function addXp(userId, username, guildId) {
    const key = `${guildId}_${userId}`;
    
    if (!userData[key]) {
        userData[key] = {
            userId,
            username,
            xp: 0,
            level: 1,
            totalMessages: 0
        };
    }

    // Ajouter XP aléatoire entre 15 et 25
    const xpGain = Math.floor(Math.random() * 11) + 15;
    userData[key].xp += xpGain;
    userData[key].totalMessages++;

    let leveledUp = false;
    let newLevel = userData[key].level;

    // Vérifier si l'utilisateur monte de niveau
    while (userData[key].xp >= calculateXpForNextLevel(userData[key].level)) {
        userData[key].xp -= calculateXpForNextLevel(userData[key].level);
        userData[key].level++;
        leveledUp = true;
        newLevel = userData[key].level;
    }

    saveData();
    
    return { leveledUp, newLevel, xpGain };
}

// Event: Bot prêt
client.once('ready', () => {
    console.log(`✨ Gold Experience est en ligne !`);
    console.log(`👤 Connecté en tant que ${client.user.tag}`);
    console.log(`🌟 Serveurs actifs: ${client.guilds.cache.size}`);
    console.log(`📝 Préfixe: ${PREFIX}`);
    client.user.setPresence({
        activities: [{ name: 'créer la vie | GE!aide', type: 0 }],
        status: 'online'
    });
    loadData();
});

// Event: Gestion des messages
client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.guild) return;

    // ===== GAIN D'XP =====
    const result = addXp(message.author.id, message.author.username, message.guild.id);

    if (result.leveledUp) {
        const rank = getStandRank(result.newLevel);
        const reward = getLifeCreationReward(result.newLevel);

        const levelUpEmbed = new EmbedBuilder()
            .setColor(rank.color)
            .setTitle('✨ LEVEL UP ! ✨')
            .setDescription(`**${message.author.username}** a atteint le niveau **${result.newLevel}** !`)
            .addFields(
                { name: '🎖️ Nouveau Rang', value: rank.name, inline: true },
                { name: '🌟 Création Débloquée', value: reward, inline: true }
            )
            .setFooter({ text: '"Je vais te donner vie !" - Giorno Giovanna' })
            .setTimestamp();

        message.channel.send({ embeds: [levelUpEmbed] });
    }

    // ===== COMMANDES =====
    if (!message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // === GE!aide ===
    if (command === 'aide' || command === 'help') {
        const embed = new EmbedBuilder()
            .setColor(0xFFD700)
            .setTitle('📖 Gold Experience - Commandes')
            .setDescription('Voici toutes les commandes disponibles :')
            .addFields(
                { name: `${PREFIX}niveau [@utilisateur]`, value: 'Affiche ton niveau ou celui d\'un autre utilisateur' },
                { name: `${PREFIX}classement`, value: 'Affiche le top 10 du serveur' },
                { name: `${PREFIX}rangs`, value: 'Liste tous les rangs de Stand disponibles' },
                { name: `${PREFIX}creations`, value: 'Liste toutes les créations de vie débloquables' },
                { name: `${PREFIX}aide`, value: 'Affiche ce message d\'aide' }
            )
            .setFooter({ text: 'Gold Experience - Système de Niveaux' })
            .setTimestamp();

        return message.channel.send({ embeds: [embed] });
    }

    // === GE!niveau ===
    if (command === 'niveau' || command === 'level' || command === 'lvl') {
        const target = message.mentions.users.first() || message.author;
        const key = `${message.guild.id}_${target.id}`;
        const user = userData[key];

        if (!user) {
            return message.reply(`❌ ${target.username} n'a pas encore de niveau. Envoie des messages pour gagner de l'XP !`);
        }

        const rank = getStandRank(user.level);
        const reward = getLifeCreationReward(user.level);
        const xpNeeded = calculateXpForNextLevel(user.level);
        const progress = Math.floor((user.xp / xpNeeded) * 100);

        const embed = new EmbedBuilder()
            .setColor(rank.color)
            .setTitle(`${reward} Profil de ${target.username}`)
            .setThumbnail(target.displayAvatarURL({ dynamic: true }))
            .addFields(
                { name: '📊 Niveau', value: `**${user.level}**`, inline: true },
                { name: '⚡ XP', value: `${user.xp} / ${xpNeeded}`, inline: true },
                { name: '📈 Progression', value: `${progress}%`, inline: true },
                { name: '🎖️ Rang de Stand', value: rank.name, inline: true },
                { name: '💬 Messages', value: `${user.totalMessages}`, inline: true },
                { name: '🌟 Création', value: reward, inline: true }
            )
            .setFooter({ text: 'Gold Experience - Système de Niveaux' })
            .setTimestamp();

        return message.channel.send({ embeds: [embed] });
    }

    // === GE!classement ===
    if (command === 'classement' || command === 'leaderboard' || command === 'top') {
        // Filtrer les utilisateurs du serveur actuel
        const guildData = Object.entries(userData)
            .filter(([key]) => key.startsWith(`${message.guild.id}_`))
            .map(([_, user]) => user)
            .sort((a, b) => {
                if (b.level !== a.level) return b.level - a.level;
                return b.xp - a.xp;
            })
            .slice(0, 10);

        if (guildData.length === 0) {
            return message.reply('❌ Aucune donnée de niveau pour ce serveur.');
        }

        const medals = ['🥇', '🥈', '🥉'];
        const leaderboard = guildData.map((user, index) => {
            const medal = medals[index] || `**${index + 1}.**`;
            return `${medal} **${user.username}** - Niv. ${user.level} (${user.xp} XP) ${getLifeCreationReward(user.level)}`;
        }).join('\n');

        const embed = new EmbedBuilder()
            .setColor(0xFFD700)
            .setTitle('👑 Classement Gold Experience')
            .setDescription(leaderboard)
            .setFooter({ text: 'Top 10 des utilisateurs les plus actifs' })
            .setTimestamp();

        return message.channel.send({ embeds: [embed] });
    }

    // === GE!rangs ===
    if (command === 'rangs' || command === 'ranks') {
        const embed = new EmbedBuilder()
            .setColor(0xFFD700)
            .setTitle('🎖️ Rangs de Stand Disponibles')
            .setDescription('Voici tous les rangs que tu peux atteindre :')
            .addFields(
                { name: 'Niveau 1-4', value: '🥚 Nouvel Utilisateur' },
                { name: 'Niveau 5-9', value: '🌱 Stand Awakening' },
                { name: 'Niveau 10-19', value: '⚡ Manieur de Stand' },
                { name: 'Niveau 20-29', value: '💪 Utilisateur Expérimenté' },
                { name: 'Niveau 30-39', value: '🌟 Maître du Stand' },
                { name: 'Niveau 40-49', value: '✨ Stand Éveillé' },
                { name: 'Niveau 50+', value: '👑 Gold Experience Requiem' }
            )
            .setFooter({ text: '"Kore ga... Requiem da."' })
            .setTimestamp();

        return message.channel.send({ embeds: [embed] });
    }

    // === GE!creations ===
    if (command === 'creations' || command === 'rewards') {
        const embed = new EmbedBuilder()
            .setColor(0x32CD32)
            .setTitle('🌟 Créations de Vie Débloquables')
            .setDescription('Récompenses basées sur le pouvoir de Gold Experience :')
            .addFields(
                { name: 'Niveau 1-4', value: '🦎 Grenouille' },
                { name: 'Niveau 5-9', value: '🐍 Serpent' },
                { name: 'Niveau 10-14', value: '🦂 Scorpion' },
                { name: 'Niveau 15-19', value: '🐢 Tortue (Coco Jumbo)' },
                { name: 'Niveau 20-29', value: '🌿 Arbre de Vie' },
                { name: 'Niveau 30-39', value: '🦋 Papillon Doré' },
                { name: 'Niveau 40-49', value: '✨ Création Divine' },
                { name: 'Niveau 50+', value: '👑 Requiem Éternel' }
            )
            .setFooter({ text: '"Je vais te donner vie !" - Giorno Giovanna' })
            .setTimestamp();

        return message.channel.send({ embeds: [embed] });
    }
});

// Gestion des erreurs
client.on('error', console.error);

// Connexion du bot
client.login(TOKEN);