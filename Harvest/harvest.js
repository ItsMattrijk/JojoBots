const { Client, GatewayIntentBits, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

// ================= CONFIGURATION =================
const PREFIX = 'H!';
const EARN_PER_MESSAGE = 5;
const MESSAGE_COOLDOWN = 60000;
const VOICE_EARN_RATE = 10;

// ================= CLIENT =================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMembers
  ]
});

// ================= BASE DE DONNÉES (mémoire) =================
const economy = new Map();
const voiceTracking = new Map();

// ================= BOUTIQUE =================
const shop = {
  role_custom: {
    name: '💎 Rôle personnalisé',
    price: 5000,
    description: 'Crée ton propre rôle avec une couleur aléatoire'
  },
  rename: {
    name: '📝 Changement de pseudo',
    price: 1000,
    description: 'Change ton pseudo sur le serveur'
  },
  color: {
    name: '🎨 Couleur Harvest',
    price: 500,
    description: 'Une couleur spéciale pendant 24h'
  }
};

// ================= UTILISATEUR =================
function getUser(userId) {
  if (!economy.has(userId)) {
    economy.set(userId, {
      balance: 100,
      lastMessageTime: 0,
      lastDaily: 0,
      inventory: []
    });
  }
  return economy.get(userId);
}

// ================= MESSAGE CREATE =================
client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  const userId = message.author.id;
  const user = getUser(userId);
  const now = Date.now();

  // 💰 Gain automatique par message
  if (now - user.lastMessageTime >= MESSAGE_COOLDOWN) {
    user.balance += EARN_PER_MESSAGE;
    user.lastMessageTime = now;

    if (Math.random() < 0.05) {
      message.react('💰');
    }
  }

  // ❌ Pas une commande
  if (!message.content.startsWith(PREFIX)) return;

  // ================= PARSING =================
  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  // ================= ARGENT =================
  if (command === 'argent') {
    const embed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle('💰 Argent')
      .setDescription(`Tu possèdes **${user.balance}🪙**`)
      .setThumbnail(message.author.displayAvatarURL());

    return message.reply({ embeds: [embed] });
  }

  // ================= LOTERIE =================
  else if (command === 'loterie') {
    const price = 100;

    if (user.balance < price) {
      return message.reply('❌ Il te faut **100🪙** pour jouer.');
    }

    user.balance -= price;

    const suspense = await message.reply('🎰 Harvest secoue la machine...');

    setTimeout(() => {
      const roll = Math.random();

      if (roll < 0.05) {
        const gain = Math.floor(Math.random() * 5000) + 5000;
        user.balance += gain;
        suspense.edit(`💥 **JACKPOT !** 💥\nTu gagnes **${gain}🪙**`);
      }
      else if (roll < 0.25) {
        const gain = Math.floor(Math.random() * 900) + 300;
        user.balance += gain;
        suspense.edit(`💰 Bien joué ! +${gain}🪙`);
      }
      else if (roll < 0.75) {
        suspense.edit('😐 Rien cette fois... D’Arby sourit.');
      }
      else {
        const loss = Math.min(200, user.balance);
        user.balance -= loss;
        suspense.edit(`💀 Mauvais tirage ! -${loss}🪙`);
      }
    }, 3000);
  }

  // ================= BOUTIQUE =================
  else if (command === 'boutique') {
    const embed = new EmbedBuilder()
      .setColor('#9B59B6')
      .setTitle('🏪 Boutique de Harvest')
      .setFooter({ text: 'Utilise H!acheter <id>' });

    for (const [id, item] of Object.entries(shop)) {
      embed.addFields({
        name: `${item.name} — ${item.price}🪙`,
        value: `${item.description}\nID: \`${id}\``
      });
    }

    return message.reply({ embeds: [embed] });
  }

  // ================= ACHETER =================
  else if (command === 'acheter') {
    const itemId = args[0];
    const item = shop[itemId];

    if (!item) {
      return message.reply('❌ Cet objet n’existe pas.');
    }

    if (user.balance < item.price) {
      return message.reply('❌ Pas assez de pièces.');
    }

    user.balance -= item.price;

    if (itemId === 'role_custom') {
      if (!message.guild.members.me.permissions.has(PermissionFlagsBits.ManageRoles)) {
        user.balance += item.price;
        return message.reply('❌ Je n’ai pas la permission de gérer les rôles.');
      }

      message.reply('✏️ Quel nom pour ton rôle ? (30s)');

      const collector = message.channel.createMessageCollector({
        filter: m => m.author.id === userId,
        max: 1,
        time: 30000
      });

      collector.on('collect', async m => {
        const role = await message.guild.roles.create({
          name: m.content,
          color: Math.floor(Math.random() * 16777215)
        });
        await message.member.roles.add(role);
        message.reply(`✅ Rôle **${role.name}** créé !`);
      });
    } else {
      user.inventory.push(itemId);
      message.reply(`✅ **${item.name}** ajouté à ton inventaire.`);
    }
  }

  // ================= QUOTIDIEN =================
  else if (command === 'quotidien') {
    const oneDay = 86400000;

    if (now - user.lastDaily < oneDay) {
      return message.reply('⏰ Reviens plus tard.');
    }

    const gain = 200 + Math.floor(Math.random() * 100);
    user.balance += gain;
    user.lastDaily = now;

    message.reply(`🎁 Tu gagnes **${gain}🪙** !`);
  }

  // ================= CLASSEMENT =================
  else if (command === 'classement') {
    const top = [...economy.entries()]
      .sort((a, b) => b[1].balance - a[1].balance)
      .slice(0, 10);

    const embed = new EmbedBuilder()
      .setColor('#E74C3C')
      .setTitle('🏆 Classement');

    embed.setDescription(
      top.map((e, i) => {
        const u = client.users.cache.get(e[0]);
        return `**${i + 1}.** ${u ? u.username : 'Inconnu'} — ${e[1].balance}🪙`;
      }).join('\n')
    );

    message.reply({ embeds: [embed] });
  }

  // ================= AIDE =================
  else if (command === 'aide') {
    const embed = new EmbedBuilder()
      .setColor('#3498DB')
      .setTitle('📖 Commandes')
      .setDescription(`
💰 **H!argent**
🎰 **H!loterie**
🛒 **H!boutique**
🛍️ **H!acheter <id>**
🎁 **H!quotidien**
🏆 **H!classement**
      `);

    message.reply({ embeds: [embed] });
  }
});

// ================= VOCAL =================
client.on('voiceStateUpdate', (oldState, newState) => {
  const userId = newState.id;

  if (!oldState.channelId && newState.channelId) {
    voiceTracking.set(userId, Date.now());
  }

  if (oldState.channelId && !newState.channelId) {
    const start = voiceTracking.get(userId);
    if (!start) return;

    const minutes = Math.floor((Date.now() - start) / 60000);
    if (minutes > 0) {
      const user = getUser(userId);
      user.balance += minutes * VOICE_EARN_RATE;
    }

    voiceTracking.delete(userId);
  }
});

// ================= READY =================
client.on('ready', () => {
  console.log(`✅ Harvest connecté : ${client.user.tag}`);
  client.user.setActivity('collecter des pièces 💰');
});

// 🔐 METS TON TOKEN ICI
client.login('Ton_Token_Ici');
