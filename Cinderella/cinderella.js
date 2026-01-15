const { Client, GatewayIntentBits, EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const path = require('path');

// Configuration
const PREFIX = 'C!';
const CONFIG_FILE = path.join(__dirname, 'reaction_roles.json');

// Initialisation du client Discord
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// Stockage des reaction roles
let reactionRoles = {};

// Charger la configuration
function loadConfig() {
    try {
        if (fs.existsSync(CONFIG_FILE)) {
            reactionRoles = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
        }
    } catch (error) {
        console.error('Erreur lors du chargement de la config:', error);
    }
}

// Sauvegarder la configuration
function saveConfig() {
    try {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify(reactionRoles, null, 2));
    } catch (error) {
        console.error('Erreur lors de la sauvegarde:', error);
    }
}

// Citations dramatiques de Cinderella
const quotes = [
    "Avec mon Stand, je peux transformer ton apparence et ton destin… mais attention au prix à payer !",
    "La beauté est éphémère… Tout comme ce rôle peut l'être !",
    "Ton destin a changé ! Cinderella a fait son œuvre !",
    "Une transformation parfaite… Grâce au pouvoir de Cinderella !",
    "Attention ! Si tu enlèves ce rôle, tu pourrais perdre bien plus…",
    "Le miroir de Cinderella ne ment jamais ! Voici ton nouveau visage !",
    "Ta destinée est scellée… Du moins jusqu'à la prochaine transformation !"
];

function getRandomQuote() {
    return quotes[Math.floor(Math.random() * quotes.length)];
}

// Event: Bot prêt
client.once('ready', () => {
    console.log(`✨ Cinderella est connecté en tant que ${client.user.tag}`);
    console.log('🎩 "Avec mon Stand, je transforme les destinées !"');
    loadConfig();
    
    client.user.setActivity('transformer les destinées | C!help', { type: 'PLAYING' });
});

// Event: Réaction ajoutée
client.on('messageReactionAdd', async (reaction, user) => {
    if (user.bot) return;

    // Gérer les reactions partielles
    if (reaction.partial) {
        try {
            await reaction.fetch();
        } catch (error) {
            console.error('Erreur lors de la récupération de la réaction:', error);
            return;
        }
    }

    const messageId = reaction.message.id;
    const emoji = reaction.emoji.name;

    // Vérifier si ce message a des reaction roles configurés
    if (reactionRoles[messageId] && reactionRoles[messageId][emoji]) {
        const roleId = reactionRoles[messageId][emoji];
        const member = reaction.message.guild.members.cache.get(user.id);
        const role = reaction.message.guild.roles.cache.get(roleId);

        if (role && member) {
            try {
                await member.roles.add(role);
                
                // Message de confirmation dramatique
                const embed = new EmbedBuilder()
                    .setColor('#FF1493')
                    .setTitle('✨ Transformation Réussie ! ✨')
                    .setDescription(`**${user.username}**, ${getRandomQuote()}`)
                    .addFields(
                        { name: '🎭 Rôle Obtenu', value: `${role.name}`, inline: true },
                        { name: '💫 Stand', value: 'Cinderella', inline: true }
                    )
                    .setThumbnail('https://i.imgur.com/placeholder.png')
                    .setFooter({ text: '🎩 Cinderella - Le Stand qui change les destins' })
                    .setTimestamp();

                await user.send({ embeds: [embed] }).catch(() => {});
            } catch (error) {
                console.error('Erreur lors de l\'ajout du rôle:', error);
            }
        }
    }
});

// Event: Réaction retirée
client.on('messageReactionRemove', async (reaction, user) => {
    if (user.bot) return;

    if (reaction.partial) {
        try {
            await reaction.fetch();
        } catch (error) {
            console.error('Erreur lors de la récupération de la réaction:', error);
            return;
        }
    }

    const messageId = reaction.message.id;
    const emoji = reaction.emoji.name;

    if (reactionRoles[messageId] && reactionRoles[messageId][emoji]) {
        const roleId = reactionRoles[messageId][emoji];
        const member = reaction.message.guild.members.cache.get(user.id);
        const role = reaction.message.guild.roles.cache.get(roleId);

        if (role && member) {
            try {
                await member.roles.remove(role);
                
                const embed = new EmbedBuilder()
                    .setColor('#8B008B')
                    .setTitle('⚠️ Transformation Annulée !')
                    .setDescription(`**${user.username}**, tu as retiré le rôle... Attention au prix de ce choix !`)
                    .addFields(
                        { name: '🎭 Rôle Retiré', value: `${role.name}`, inline: true }
                    )
                    .setFooter({ text: '🎩 Cinderella - Chaque choix a des conséquences' })
                    .setTimestamp();

                await user.send({ embeds: [embed] }).catch(() => {});
            } catch (error) {
                console.error('Erreur lors du retrait du rôle:', error);
            }
        }
    }
});

// Event: Messages
client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // Commande: Help
    if (command === 'help') {
        const embed = new EmbedBuilder()
            .setColor('#FF69B4')
            .setTitle('🎩 Cinderella - Guide des Commandes')
            .setDescription('*"Avec mon Stand, je peux transformer ton apparence et ton destin… mais attention au prix à payer !"*')
            .addFields(
                { name: '✨ Commandes Utilisateur', value: '`C!help` - Affiche ce menu\n`C!roles` - Liste les rôles disponibles', inline: false },
                { name: '⚙️ Commandes Admin', value: '`C!setup` - Crée un message de reaction roles\n`C!addrole <emoji> <@role>` - Ajoute un rôle au dernier message setup\n`C!clear` - Supprime la configuration du dernier message', inline: false },
                { name: '📖 À propos', value: 'Bot inspiré du Stand **Cinderella** d\'Aya Tsuji\n*JoJo\'s Bizarre Adventure: Diamond is Unbreakable*', inline: false }
            )
            .setFooter({ text: '💫 Transforme ton serveur avec style !' })
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    }

    // Commande: Setup (Admin seulement)
    if (command === 'setup') {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ Seuls les administrateurs peuvent utiliser cette commande !');
        }

        const embed = new EmbedBuilder()
            .setColor('#FF1493')
            .setTitle('🎭 Salon de Transformation Cinderella 🎭')
            .setDescription('*Réagis avec les emojis ci-dessous pour obtenir tes rôles !*\n\n**Le miroir de Cinderella révèle ton véritable visage...**')
            .addFields(
                { name: '✨ Comment ça marche ?', value: 'Clique sur une réaction pour obtenir le rôle correspondant.\nRe-clique pour le retirer.' },
                { name: '⚠️ Attention', value: '*Chaque transformation a ses conséquences... Choisis sagement !*' }
            )
            .setImage('https://m.media-amazon.com/images/M/MV5BYThiNmIyY2EtNzI5Zi00ZmQ4LTg1N2EtN2JkNDI5ZjE4MGRmXkEyXkFqcGc@._V1_.jpg')
            .setFooter({ text: '🎩 Cinderella - Le Stand qui change les destins' })
            .setTimestamp();

        const setupMessage = await message.channel.send({ embeds: [embed] });
        
        // Sauvegarder l'ID du message pour configuration ultérieure
        reactionRoles[setupMessage.id] = {};
        saveConfig();

        await message.reply(`✅ Message de reaction roles créé ! Utilise \`C!addrole <emoji> <@role>\` pour ajouter des rôles.`);
    }

    // Commande: Add Role (Admin seulement)
    if (command === 'addrole') {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ Seuls les administrateurs peuvent utiliser cette commande !');
        }

        const emoji = args[0];
        const role = message.mentions.roles.first();

        if (!emoji || !role) {
            return message.reply('❌ Usage: `C!addrole <emoji> <@role>`');
        }

        // Trouver le dernier message de setup
        const lastSetupId = Object.keys(reactionRoles).pop();
        if (!lastSetupId) {
            return message.reply('❌ Aucun message de setup trouvé ! Utilise d\'abord `C!setup`');
        }

        try {
            const setupMessage = await message.channel.messages.fetch(lastSetupId);
            await setupMessage.react(emoji);
            
            reactionRoles[lastSetupId][emoji] = role.id;
            saveConfig();

            await message.reply(`✅ Rôle **${role.name}** ajouté pour l'emoji ${emoji} !`);
        } catch (error) {
            console.error('Erreur:', error);
            await message.reply('❌ Erreur lors de l\'ajout du rôle. Vérifie que l\'emoji est valide !');
        }
    }

    // Commande: Roles
    if (command === 'roles') {
        const embed = new EmbedBuilder()
            .setColor('#DA70D6')
            .setTitle('🎭 Rôles Disponibles via Cinderella')
            .setDescription('Voici les rôles que tu peux obtenir en réagissant aux messages du bot :')
            .setFooter({ text: '✨ Transforme-toi avec Cinderella !' });

        let hasRoles = false;
        for (const [messageId, roles] of Object.entries(reactionRoles)) {
            for (const [emoji, roleId] of Object.entries(roles)) {
                const role = message.guild.roles.cache.get(roleId);
                if (role) {
                    embed.addFields({ name: `${emoji}`, value: role.name, inline: true });
                    hasRoles = true;
                }
            }
        }

        if (!hasRoles) {
            embed.setDescription('Aucun rôle configuré pour le moment...');
        }

        await message.reply({ embeds: [embed] });
    }

    // Commande: Clear (Admin)
    if (command === 'clear') {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('❌ Seuls les administrateurs peuvent utiliser cette commande !');
        }

        reactionRoles = {};
        saveConfig();
        await message.reply('✅ Toutes les configurations de reaction roles ont été supprimées !');
    }
});

// Gestion des erreurs
process.on('unhandledRejection', error => {
    console.error('Erreur non gérée:', error);
});

// Connexion du bot
client.login('Ton_Token_Ici');