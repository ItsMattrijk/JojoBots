const { Client, GatewayIntentBits, EmbedBuilder, PermissionFlagsBits, AuditLogEvent } = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildPresences
    ]
});

// Configuration
const CONFIG = {
    TOKEN: 'Ton_Token_Ici',
    LOG_CHANNEL_ID: 'LOG_CHANNEL_ID_ICI',
    ADMIN_ROLE_ID: 'Admin_Role_ID_ICI',
    MOD_ROLE_ID: 'Modo_Role_ID_ICI',
    ANTI_RAID: {
        enabled: true,
        joinThreshold: 5, // Nombre de membres rejoignant
        timeWindow: 10000, // Période en ms (10 secondes)
        action: 'kick' // kick ou ban
    }
};

// Système anti-raid
const joinTracker = new Map();

// Couleur King Crimson
const KC_COLOR = 0x8B0000;

// Fonction pour envoyer des logs
async function sendLog(guild, embed) {
    const logChannel = guild.channels.cache.get(CONFIG.LOG_CHANNEL_ID);
    if (logChannel) {
        await logChannel.send({ embeds: [embed] });
    }
}

client.once('ready', () => {
    console.log(`✅ King Crimson est actif ! Connecté en tant que ${client.user.tag}`);
    console.log(`🔴 Le temps a été effacé... Les logs sont surveillés.`);
    client.user.setActivity('surveiller le temps | !kc help', { type: 'WATCHING' });
});

// LOG: Membre rejoint
client.on('guildMemberAdd', async member => {
    // Anti-raid
    if (CONFIG.ANTI_RAID.enabled) {
        const now = Date.now();
        const recent = joinTracker.get(member.guild.id) || [];
        const filtered = recent.filter(time => now - time < CONFIG.ANTI_RAID.timeWindow);
        filtered.push(now);
        joinTracker.set(member.guild.id, filtered);

        if (filtered.length >= CONFIG.ANTI_RAID.joinThreshold) {
            const embed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('⚠️ RAID DÉTECTÉ - KING CRIMSON ACTIVÉ')
                .setDescription(`**${filtered.length} membres** ont rejoint en **${CONFIG.ANTI_RAID.timeWindow / 1000}s**\n\n🔴 *Le temps a été effacé...*`)
                .addFields({ name: 'Action', value: `Tous les nouveaux membres seront ${CONFIG.ANTI_RAID.action === 'kick' ? 'expulsés' : 'bannis'}` })
                .setTimestamp();
            
            await sendLog(member.guild, embed);

            // Action anti-raid
            try {
                if (CONFIG.ANTI_RAID.action === 'kick') {
                    await member.kick('Anti-raid automatique - King Crimson');
                } else {
                    await member.ban({ reason: 'Anti-raid automatique - King Crimson' });
                }
            } catch (error) {
                console.error('Erreur anti-raid:', error);
            }
            return;
        }
    }

    // Log normal
    const embed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('➕ Nouveau Membre')
        .setThumbnail(member.user.displayAvatarURL())
        .addFields(
            { name: '👤 Utilisateur', value: `${member.user.tag}`, inline: true },
            { name: '🆔 ID', value: `${member.user.id}`, inline: true },
            { name: '📅 Compte créé', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: false },
            { name: '📊 Membre #', value: `${member.guild.memberCount}`, inline: true }
        )
        .setFooter({ text: 'King Crimson - Surveillance' })
        .setTimestamp();

    await sendLog(member.guild, embed);
});

// LOG: Membre quitté/kick/ban
client.on('guildMemberRemove', async member => {
    // Vérifier si c'est un kick/ban via audit log
    const auditLogs = await member.guild.fetchAuditLogs({ limit: 1, type: AuditLogEvent.MemberKick });
    const kickLog = auditLogs.entries.first();

    let action = '👋 Membre quitté';
    let color = 0xFFA500;

    if (kickLog && kickLog.target.id === member.id && Date.now() - kickLog.createdTimestamp < 5000) {
        action = '👢 Membre expulsé';
        color = 0xFF4500;
    }

    const embed = new EmbedBuilder()
        .setColor(color)
        .setTitle(action)
        .setThumbnail(member.user.displayAvatarURL())
        .addFields(
            { name: '👤 Utilisateur', value: `${member.user.tag}`, inline: true },
            { name: '🆔 ID', value: `${member.user.id}`, inline: true },
            { name: '📊 Membres restants', value: `${member.guild.memberCount}`, inline: true }
        )
        .setFooter({ text: 'King Crimson - Surveillance' })
        .setTimestamp();

    if (kickLog && kickLog.target.id === member.id) {
        embed.addFields({ name: '👮 Modérateur', value: `${kickLog.executor.tag}` });
    }

    await sendLog(member.guild, embed);
});

// LOG: Message supprimé
client.on('messageDelete', async message => {
    if (message.author?.bot) return;

    const embed = new EmbedBuilder()
        .setColor(KC_COLOR)
        .setTitle('🗑️ Message Supprimé')
        .addFields(
            { name: '👤 Auteur', value: `${message.author?.tag || 'Inconnu'}`, inline: true },
            { name: '📍 Salon', value: `${message.channel}`, inline: true },
            { name: '💬 Contenu', value: message.content || '*Aucun contenu texte*' }
        )
        .setFooter({ text: 'King Crimson - Le temps a été effacé' })
        .setTimestamp();

    await sendLog(message.guild, embed);
});

// LOG: Message modifié
client.on('messageUpdate', async (oldMessage, newMessage) => {
    if (newMessage.author?.bot) return;
    if (oldMessage.content === newMessage.content) return;

    const embed = new EmbedBuilder()
        .setColor(0xFFFF00)
        .setTitle('✏️ Message Modifié')
        .addFields(
            { name: '👤 Auteur', value: `${newMessage.author.tag}`, inline: true },
            { name: '📍 Salon', value: `${newMessage.channel}`, inline: true },
            { name: '📝 Avant', value: oldMessage.content || '*Aucun contenu*' },
            { name: '📝 Après', value: newMessage.content || '*Aucun contenu*' },
            { name: '🔗 Lien', value: `[Aller au message](${newMessage.url})` }
        )
        .setFooter({ text: 'King Crimson - Surveillance' })
        .setTimestamp();

    await sendLog(newMessage.guild, embed);
});

// LOG: Membre banni
client.on('guildBanAdd', async ban => {
    const auditLogs = await ban.guild.fetchAuditLogs({ limit: 1, type: AuditLogEvent.MemberBanAdd });
    const banLog = auditLogs.entries.first();

    const embed = new EmbedBuilder()
        .setColor(0xFF0000)
        .setTitle('🔨 Membre Banni')
        .setThumbnail(ban.user.displayAvatarURL())
        .addFields(
            { name: '👤 Utilisateur', value: `${ban.user.tag}`, inline: true },
            { name: '🆔 ID', value: `${ban.user.id}`, inline: true }
        )
        .setFooter({ text: 'King Crimson - Épitaphe prédit le ban' })
        .setTimestamp();

    if (banLog && banLog.target.id === ban.user.id) {
        embed.addFields(
            { name: '👮 Modérateur', value: `${banLog.executor.tag}`, inline: true },
            { name: '📋 Raison', value: banLog.reason || 'Aucune raison fournie' }
        );
    }

    await sendLog(ban.guild, embed);
});

// LOG: Membre débanni
client.on('guildBanRemove', async ban => {
    const embed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('🔓 Membre Débanni')
        .setThumbnail(ban.user.displayAvatarURL())
        .addFields(
            { name: '👤 Utilisateur', value: `${ban.user.tag}`, inline: true },
            { name: '🆔 ID', value: `${ban.user.id}`, inline: true }
        )
        .setFooter({ text: 'King Crimson - Seconde chance' })
        .setTimestamp();

    await sendLog(ban.guild, embed);
});

// Commandes
client.on('messageCreate', async message => {
    if (message.author.bot) return;
    if (!message.content.startsWith('KC!')) return;

    const args = message.content.slice(3).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // Vérifier les permissions admin/modo
    const isAdmin = message.member.permissions.has(PermissionFlagsBits.Administrator) || 
                    message.member.roles.cache.has(CONFIG.ADMIN_ROLE_ID);
    const isMod = message.member.roles.cache.has(CONFIG.MOD_ROLE_ID);
    const isStaff = isAdmin || isMod;

    switch (command) {
        case 'help':
            const helpEmbed = new EmbedBuilder()
                .setColor(KC_COLOR)
                .setTitle('🔴 King Crimson - Commandes')
                .setDescription('*Le temps a été effacé, seul le résultat demeure...*')
                .addFields(
                    { name: '📋 Logs Automatiques', value: '• Membres rejoints/quittés\n• Messages supprimés/modifiés\n• Bans/Kicks\n• Détection de raids' },
                    { name: '⚙️ Commandes Staff', value: '`KC!antiraid <on/off>` - Activer/désactiver l\'anti-raid\n`KC!status` - Voir le statut du bot\n`KC!config` - Voir la configuration' },
                    { name: '🔴 Stand', value: 'King Crimson efface le temps et ne conserve que les résultats !' },
                    { name: '🔒 Permissions', value: 'Seuls les **Admins** et **Modérateurs** peuvent utiliser les commandes (sauf help)' }
                )
                .setFooter({ text: 'Développé pour votre serveur JOJO' })
                .setTimestamp();
            await message.reply({ embeds: [helpEmbed] });
            break;

        case 'antiraid':
            if (!isStaff) return message.reply('❌ Cette commande est réservée aux **Admins** et **Modérateurs** !');
            
            const state = args[0]?.toLowerCase();
            if (state === 'on') {
                CONFIG.ANTI_RAID.enabled = true;
                await message.reply('✅ Anti-raid **activé** ! King Crimson protège le serveur.');
            } else if (state === 'off') {
                CONFIG.ANTI_RAID.enabled = false;
                await message.reply('❌ Anti-raid **désactivé**.');
            } else {
                await message.reply('Usage: `KC!antiraid <on/off>`');
            }
            break;

        case 'status':
            if (!isStaff) return message.reply('❌ Cette commande est réservée aux **Admins** et **Modérateurs** !');
            
            const statusEmbed = new EmbedBuilder()
                .setColor(KC_COLOR)
                .setTitle('📊 Status de King Crimson')
                .addFields(
                    { name: '🟢 Statut', value: 'En ligne', inline: true },
                    { name: '🛡️ Anti-raid', value: CONFIG.ANTI_RAID.enabled ? '✅ Activé' : '❌ Désactivé', inline: true },
                    { name: '📡 Ping', value: `${client.ws.ping}ms`, inline: true },
                    { name: '👥 Serveurs', value: `${client.guilds.cache.size}`, inline: true },
                    { name: '⏱️ Uptime', value: `${Math.floor(client.uptime / 60000)} minutes`, inline: true }
                )
                .setTimestamp();
            await message.reply({ embeds: [statusEmbed] });
            break;

        case 'config':
            if (!isStaff) return message.reply('❌ Cette commande est réservée aux **Admins** et **Modérateurs** !');
            
            const configEmbed = new EmbedBuilder()
                .setColor(KC_COLOR)
                .setTitle('⚙️ Configuration King Crimson')
                .addFields(
                    { name: '🛡️ Anti-raid', value: CONFIG.ANTI_RAID.enabled ? 'Activé' : 'Désactivé' },
                    { name: '🚪 Seuil de joins', value: `${CONFIG.ANTI_RAID.joinThreshold} membres`, inline: true },
                    { name: '⏱️ Fenêtre de temps', value: `${CONFIG.ANTI_RAID.timeWindow / 1000}s`, inline: true },
                    { name: '⚡ Action', value: CONFIG.ANTI_RAID.action === 'kick' ? 'Kick' : 'Ban', inline: true }
                )
                .setTimestamp();
            await message.reply({ embeds: [configEmbed] });
            break;
    }
});

// Gestion d'erreurs
client.on('error', error => {
    console.error('Erreur King Crimson:', error);
});

process.on('unhandledRejection', error => {
    console.error('Rejection non gérée:', error);
});

// Connexion
client.login(CONFIG.TOKEN);