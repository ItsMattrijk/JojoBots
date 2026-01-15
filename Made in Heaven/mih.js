const { Client, GatewayIntentBits, PermissionFlagsBits } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const TOKEN = 'Ton_Token_Ici';

// Configuration du serveur JoJo
const serverConfig = {
  roles: [
    { name: '👑 Admin', color: '#e74c3c', permissions: [PermissionFlagsBits.Administrator] },
    { name: '🛡️ Modérateur', color: '#3498db', permissions: [PermissionFlagsBits.ManageMessages, PermissionFlagsBits.KickMembers, PermissionFlagsBits.BanMembers] },
    { name: '👤 Membre', color: '#95a5a6', permissions: [] },
    { name: '⭐ Stand User', color: '#f1c40f', permissions: [] },
    { name: '🌟 Partie 1 - Phantom Blood', color: '#8b4513', permissions: [] },
    { name: '🔥 Partie 2 - Battle Tendency', color: '#ff6347', permissions: [] },
    { name: '⭐ Partie 3 - Stardust Crusaders', color: '#4169e1', permissions: [] },
    { name: '💎 Partie 4 - Diamond is Unbreakable', color: '#ff1493', permissions: [] },
    { name: '🐞 Partie 5 - Golden Wind', color: '#ffd700', permissions: [] },
    { name: '🦋 Partie 6 - Stone Ocean', color: '#00ced1', permissions: [] },
    { name: '🐴 Partie 7 - Steel Ball Run', color: '#9370db', permissions: [] },
    { name: '⚓ Partie 8 - JoJolion', color: '#20b2aa', permissions: [] },
    { name: '🌸 Partie 9 - The JoJoLands', color: '#ff69b4', permissions: [] }
  ],

  // Rôles de couleurs basés sur les Stands
  colorRoles: [
    { name: 'The World', color: '#FBD43D' },
    { name: 'Hermit Purple', color: '#9B4EF0' },
    { name: 'Magician\'s Red', color: '#EE1600' },
    { name: 'Heaven\'s Door', color: '#FCED26' },
    { name: 'Echoes', color: '#6BC01D' },
    { name: 'Made In Heaven', color: '#E33FD4' },
    { name: 'D4C', color: '#649FB7' },
    { name: 'Star Platinum', color: '#BF8DDD' },
    { name: 'Killer Queen', color: '#F0E1E8' },
    { name: 'Gold Experience', color: '#FFD700' },
    { name: 'Sticky Fingers', color: '#4169E1' },
    { name: 'King Crimson', color: '#DC143C' },
    { name: 'Silver Chariot', color: '#C0C0C0' },
    { name: 'Hierophant Green', color: '#228B22' },
    { name: 'Crazy Diamond', color: '#FF69B4' },
    { name: 'The Hand', color: '#4B0082' },
    { name: 'Stone Free', color: '#00CED1' },
    { name: 'Tusk', color: '#FF1493' },
    { name: 'Soft & Wet', color: '#98FB98' },
    { name: 'Purple Haze', color: '#9370DB' }
  ],
  
  categories: [
    {
      name: '📢 ACCUEIL',
      channels: [
        { name: '👋┃bienvenue', type: 0 },
        { name: '📜┃règles', type: 0 },
        { name: '📰┃annonces', type: 0 },
        { name: '🎭┃rôles', type: 0 },
        { name: '🎫┃tickets', type: 0, adminOnly: true }
      ]
    },
    {
      name: '💬 GÉNÉRAL',
      channels: [
        { name: '💭┃discussion-générale', type: 0 },
        { name: '🎨┃fanart', type: 0 },
        { name: '🎵┃musique', type: 0 },
        { name: '🎮┃jeux-jojo', type: 0 },
        { name: '🔊┃vocal-général', type: 2 }
      ]
    },
    {
      name: '⭐ PARTIES JOJO',
      channels: [
        { name: '📖┃partie-1-phantom-blood', type: 0 },
        { name: '📖┃partie-2-battle-tendency', type: 0 },
        { name: '📖┃partie-3-stardust-crusaders', type: 0 },
        { name: '📖┃partie-4-diamond-unbreakable', type: 0 },
        { name: '📖┃partie-5-golden-wind', type: 0 },
        { name: '📖┃partie-6-stone-ocean', type: 0 },
        { name: '📖┃partie-7-steel-ball-run', type: 0 },
        { name: '📖┃partie-8-jojolion', type: 0 },
        { name: '📖┃partie-9-the-jojolands', type: 0 }
      ]
    },
    {
      name: '🎯 STANDS & THÉORIES',
      channels: [
        { name: '⚡┃stands-préférés', type: 0 },
        { name: '🧠┃théories', type: 0 },
        { name: '⚔️┃versus-débats', type: 0 },
        { name: '📊┃tier-lists', type: 0 }
      ]
    },
    {
      name: '🎪 DIVERTISSEMENT',
      channels: [
        { name: '😂┃memes', type: 0 },
        { name: '🎲┃mini-jeux', type: 0 },
        { name: '🖼️┃partage-créations', type: 0 }
      ]
    },
    {
      name: '⚙️ STAFF',
      channels: [
        { name: '🔒┃salon-staff', type: 0 },
        { name: '📝┃logs', type: 0 }
      ]
    }
  ]
};

client.once('ready', () => {
  console.log(`✅ Bot connecté en tant que ${client.user.tag}`);
  console.log(`💡 Tapez !MadeInHeaven pour configurer le serveur (Admin uniquement)`);
});

client.on('messageCreate', async (message) => {
  // Ignorer les messages du bot
  if (message.author.bot) return;

  // Vérifier si c'est la commande !MadeInHeaven
  if (message.content === '!MadeInHeaven') {
    // Vérifier si l'utilisateur est admin
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ Seuls les administrateurs peuvent utiliser cette commande !');
    }

    const guild = message.guild;
    await message.reply('⏰ **Made In Heaven activé !** Configuration du serveur en cours...');

    try {
      // Création des rôles principaux
      console.log('\n📝 Création des rôles principaux...');
      const createdRoles = {};
      
      for (const roleConfig of serverConfig.roles) {
        const role = await guild.roles.create({
          name: roleConfig.name,
          color: roleConfig.color,
          permissions: roleConfig.permissions,
          reason: 'Setup automatique du serveur JoJo - !MadeInHeaven'
        });
        createdRoles[roleConfig.name] = role;
        console.log(`✅ Rôle créé: ${roleConfig.name}`);
      }

      // Création des rôles de couleurs (Stands)
      console.log('\n🎨 Création des rôles de couleurs (Stands)...');
      for (const colorRole of serverConfig.colorRoles) {
        await guild.roles.create({
          name: colorRole.name,
          color: colorRole.color,
          permissions: [],
          position: 1, // Position haute pour que la couleur soit visible
          reason: 'Rôle de couleur Stand - !MadeInHeaven'
        });
        console.log(`✅ Rôle couleur créé: ${colorRole.name}`);
      }

      // Repositionner les rôles de couleurs en haut (après Admin/Modo)
      console.log('\n🔄 Repositionnement des rôles de couleurs...');
      const allRoles = await guild.roles.fetch();
      const colorRoleObjects = allRoles.filter(r => 
        serverConfig.colorRoles.some(cr => cr.name === r.name)
      );
      
      // Mettre les rôles de couleurs juste après le rôle du bot
      let position = allRoles.size - serverConfig.colorRoles.length - 3;
      for (const role of colorRoleObjects.values()) {
        await role.setPosition(position);
        position++;
      }
      console.log('✅ Rôles de couleurs repositionnés en haut !');

      // Création des catégories et salons
      console.log('\n📁 Création des catégories et salons...');
      
      for (const categoryConfig of serverConfig.categories) {
        const category = await guild.channels.create({
          name: categoryConfig.name,
          type: 4,
          reason: 'Setup automatique du serveur JoJo - !MadeInHeaven'
        });
        console.log(`✅ Catégorie créée: ${categoryConfig.name}`);

        // Permissions spéciales pour la catégorie STAFF
        if (categoryConfig.name === '⚙️ STAFF') {
          await category.permissionOverwrites.create(guild.roles.everyone, {
            ViewChannel: false
          });
          if (createdRoles['👑 Admin']) {
            await category.permissionOverwrites.create(createdRoles['👑 Admin'], {
              ViewChannel: true
            });
          }
          if (createdRoles['🛡️ Modérateur']) {
            await category.permissionOverwrites.create(createdRoles['🛡️ Modérateur'], {
              ViewChannel: true
            });
          }
        }

        // Création des salons dans la catégorie
        for (const channelConfig of categoryConfig.channels) {
          const channel = await guild.channels.create({
            name: channelConfig.name,
            type: channelConfig.type,
            parent: category.id,
            reason: 'Setup automatique du serveur JoJo - !MadeInHeaven'
          });
          
          // Permissions spéciales pour le salon tickets
          if (channelConfig.adminOnly) {
            await channel.permissionOverwrites.create(guild.roles.everyone, {
              ViewChannel: true,
              SendMessages: false
            });
            if (createdRoles['👑 Admin']) {
              await channel.permissionOverwrites.create(createdRoles['👑 Admin'], {
                SendMessages: true
              });
            }
            if (createdRoles['🛡️ Modérateur']) {
              await channel.permissionOverwrites.create(createdRoles['🛡️ Modérateur'], {
                SendMessages: true
              });
            }
          }
          
          console.log(`  ✅ Salon créé: ${channelConfig.name}`);
        }
      }

      await message.channel.send('🎉 **Configuration terminée avec succès !**\n\n' +
        `✅ ${serverConfig.roles.length} rôles principaux créés\n` +
        `🎨 ${serverConfig.colorRoles.length} rôles de couleurs (Stands) créés\n` +
        `📁 ${serverConfig.categories.length} catégories créées\n\n` +
        '**Ton serveur JoJo\'s Bizarre Adventure est prêt !** 🌟');
      
    } catch (error) {
      console.error('❌ Erreur lors de la configuration:', error);
      await message.channel.send('❌ Une erreur s\'est produite lors de la configuration. Vérifie les permissions du bot.');
    }
  }
});

client.login(TOKEN);