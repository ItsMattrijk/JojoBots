const { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle, 
  ChannelType, 
  PermissionFlagsBits,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ]
});

// Configuration
const CONFIG = {
  PREFIX: 'HD!',
  TICKET_CATEGORY: 'Tickets',
  SUPPORT_ROLE: 'Support',
  LOG_CHANNEL: 'tickets-logs',
  TRANSCRIPT_CHANNEL: 'tickets-transcripts'
};

// Types de tickets avec emojis et couleurs
const TICKET_TYPES = {
  support: { 
    emoji: '💬', 
    label: 'Support Technique', 
    color: '#5865F2',
    description: 'Problème technique ou bug'
  },
  question: { 
    emoji: '❓', 
    label: 'Question Générale', 
    color: '#57F287',
    description: 'Question ou information'
  },
  report: { 
    emoji: '🚨', 
    label: 'Signalement', 
    color: '#ED4245',
    description: 'Signaler un utilisateur ou contenu'
  },
  partnership: { 
    emoji: '🤝', 
    label: 'Partenariat', 
    color: '#FEE75C',
    description: 'Proposition de partenariat'
  },
  other: { 
    emoji: '📋', 
    label: 'Autre', 
    color: '#9B59B6',
    description: 'Autre demande'
  }
};

// Stockage des tickets actifs
const activeTickets = new Map();
const ticketMessages = new Map(); // Pour les transcripts

client.once('clientReady', () => {
  console.log(`✅ ${client.user.tag} est connecté et prêt!`);
  console.log(`📋 Serveurs: ${client.guilds.cache.size}`);
  client.user.setActivity('les pages de votre esprit 📖', { type: 3 });
});

// Commandes
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith(CONFIG.PREFIX)) return;

  const args = message.content.slice(CONFIG.PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  // Setup tickets avec menu de sélection - SEULEMENT POUR ADMIN
  if (command === 'tickets') {
    // Vérification des permissions administrateur
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ **Accès refusé** - Seuls les administrateurs peuvent utiliser cette commande.');
    }

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('🎫 Heaven\'s Door - Système de Tickets Premium')
      .setDescription(
        '**📖 Heaven\'s Door est activé.**\n\n' +
        'Rohan Kishibe a ouvert votre esprit pour comprendre votre demande.\n\n' +
        '✨ **Comment ouvrir une page (ticket) ?**\n' +
        '1️⃣ Activez Heaven\'s Door\n' +
        '2️⃣ Choisissez le type de requête\n' +
        '3️⃣ Écrivez votre histoire\n' +
        '4️⃣ Le support lira votre "page"\n\n' +
        '🔒 **Votre esprit reste confidentiel**'
      )
      .addFields(
        { name: '💬 Support Technique', value: 'Bug, problème technique', inline: true },
        { name: '❓ Question', value: 'Information générale', inline: true },
        { name: '🚨 Signalement', value: 'Signaler un problème', inline: true },
        { name: '🤝 Partenariat', value: 'Proposition commerciale', inline: true },
        { name: '📋 Autre', value: 'Autre demande', inline: true },
        { name: '\u200b', value: '\u200b', inline: true }
      )
      .setImage('https://static.wikia.nocookie.net/jjba/images/7/76/Heaven%27s_Door_Manga.Infobox.png/revision/latest?cb=20180623161618&path-prefix=fr')
      .setFooter({ 
        text: 'Heaven\'s Door • "Your life is an open book."', 
        iconURL: client.user.displayAvatarURL() 
      })
      .setTimestamp();

    const button = new ButtonBuilder()
      .setCustomId('open_ticket_menu')
      .setLabel('Ouvrir un Ticket')
      .setEmoji('🎫')
      .setStyle(ButtonStyle.Success);

    const row = new ActionRowBuilder().addComponents(button);

    await message.channel.send({ embeds: [embed], components: [row] });
    message.delete().catch(() => {});
  }

  // Fermer un ticket
  if (command === 'close') {
    const ticket = activeTickets.get(message.channel.id);
    
    if (!ticket) {
      return message.reply('❌ Cette commande ne fonctionne que dans un ticket.');
    }

    const closeEmbed = new EmbedBuilder()
      .setColor('#FFA500')
      .setTitle('⚠️ Confirmation de fermeture')
      .setDescription('Voulez-vous vraiment fermer ce ticket ?\n\n**Cette action est irréversible.**')
      .addFields(
        { name: 'Créé par', value: `<@${ticket.userId}>`, inline: true },
        { name: 'Type', value: ticket.type, inline: true },
        { name: 'Ouvert depuis', value: `<t:${Math.floor(ticket.createdAt.getTime() / 1000)}:R>`, inline: true }
      )
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('confirm_close')
        .setLabel('Fermer le ticket')
        .setEmoji('🔒')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('confirm_close_transcript')
        .setLabel('Fermer avec transcript')
        .setEmoji('📄')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('cancel_close')
        .setLabel('Annuler')
        .setEmoji('❌')
        .setStyle(ButtonStyle.Secondary)
    );

    await message.channel.send({ embeds: [closeEmbed], components: [row] });
  }

  // Ajouter un utilisateur au ticket
  if (command === 'add') {
    const ticket = activeTickets.get(message.channel.id);
    if (!ticket) return message.reply('❌ Cette commande ne fonctionne que dans un ticket.');

    const user = message.mentions.users.first();
    if (!user) return message.reply('❌ Mentionnez un utilisateur : `HD!add @utilisateur`');

    try {
      await message.channel.permissionOverwrites.create(user, {
        ViewChannel: true,
        SendMessages: true,
        ReadMessageHistory: true
      });

      const addEmbed = new EmbedBuilder()
        .setColor('#00FF00')
        .setDescription(`✅ ${user} a été ajouté au ticket par ${message.author}`)
        .setTimestamp();

      await message.channel.send({ embeds: [addEmbed] });
    } catch (error) {
      message.reply('❌ Erreur lors de l\'ajout de l\'utilisateur.');
    }
  }

  // Retirer un utilisateur du ticket
  if (command === 'remove') {
    const ticket = activeTickets.get(message.channel.id);
    if (!ticket) return message.reply('❌ Cette commande ne fonctionne que dans un ticket.');

    const user = message.mentions.users.first();
    if (!user) return message.reply('❌ Mentionnez un utilisateur : `HD!remove @utilisateur`');

    try {
      await message.channel.permissionOverwrites.delete(user);

      const removeEmbed = new EmbedBuilder()
        .setColor('#FF0000')
        .setDescription(`🚫 ${user} a été retiré du ticket par ${message.author}`)
        .setTimestamp();

      await message.channel.send({ embeds: [removeEmbed] });
    } catch (error) {
      message.reply('❌ Erreur lors du retrait de l\'utilisateur.');
    }
  }

  // Claim un ticket (pour le support)
  if (command === 'claim') {
    const ticket = activeTickets.get(message.channel.id);
    if (!ticket) return message.reply('❌ Cette commande ne fonctionne que dans un ticket.');

    if (ticket.claimedBy) {
      return message.reply(`❌ Ce ticket est déjà pris en charge par <@${ticket.claimedBy}>`);
    }

    ticket.claimedBy = message.author.id;

          const claimEmbed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Ticket pris en charge')
      .setDescription(`${message.author} s'occupe maintenant de ce ticket.`)
      .setTimestamp();

    await message.channel.send({ embeds: [claimEmbed] });
    await message.channel.setName(`📌-${message.channel.name.replace('ticket-', '')}`);
  }
});

// Stocker les messages pour le transcript
client.on('messageCreate', (message) => {
  if (!activeTickets.has(message.channel.id)) return;
  
  if (!ticketMessages.has(message.channel.id)) {
    ticketMessages.set(message.channel.id, []);
  }
  
  ticketMessages.get(message.channel.id).push({
    author: message.author.tag,
    content: message.content,
    timestamp: message.createdAt
  });
});

// Gestion des interactions
client.on('interactionCreate', async (interaction) => {
  // Menu de sélection du type de ticket
  if (interaction.isButton() && interaction.customId === 'open_ticket_menu') {
    const existingTicket = Array.from(activeTickets.values()).find(
      t => t.userId === interaction.user.id
    );

    if (existingTicket) {
      return interaction.reply({
        content: `❌ Vous avez déjà un ticket ouvert: <#${existingTicket.channelId}>`,
        flags: 64 // ephemeral
      });
    }

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('select_ticket_type')
      .setPlaceholder('🎯 Sélectionnez le type de ticket')
      .addOptions(
        Object.entries(TICKET_TYPES).map(([key, value]) => ({
          label: value.label,
          description: value.description,
          value: key,
          emoji: value.emoji
        }))
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await interaction.reply({
      content: '**Choisissez la catégorie de votre ticket :**',
      components: [row],
      flags: 64 // ephemeral
    });
  }

  // Sélection du type et modal
  if (interaction.isStringSelectMenu() && interaction.customId === 'select_ticket_type') {
    const ticketType = interaction.values[0];
    
    const modal = new ModalBuilder()
      .setCustomId(`ticket_modal_${ticketType}`)
      .setTitle(`${TICKET_TYPES[ticketType].emoji} ${TICKET_TYPES[ticketType].label}`);

    const reasonInput = new TextInputBuilder()
      .setCustomId('ticket_reason')
      .setLabel('Décrivez votre demande en détail')
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder('Expliquez votre problème, question ou demande...')
      .setRequired(true)
      .setMinLength(10)
      .setMaxLength(1000);

    const firstRow = new ActionRowBuilder().addComponents(reasonInput);
    modal.addComponents(firstRow);

    try {
      await interaction.showModal(modal);
    } catch (error) {
      console.error('Erreur modal:', error);
    }
  }

  // Soumission du modal et création du ticket
  if (interaction.isModalSubmit() && interaction.customId.startsWith('ticket_modal_')) {
    const ticketType = interaction.customId.replace('ticket_modal_', '');
    const reason = interaction.fields.getTextInputValue('ticket_reason');

    // Vérifier si l'utilisateur a déjà un ticket
    const existingTicket = Array.from(activeTickets.values()).find(
      t => t.userId === interaction.user.id
    );

    if (existingTicket) {
      return interaction.reply({
        content: `❌ Vous avez déjà un ticket ouvert: <#${existingTicket.channelId}>`,
        ephemeral: true
      });
    }

    // Répondre immédiatement puis créer le ticket
    await interaction.reply({
      content: '⏳ Création de votre ticket en cours...',
      flags: 64 // ephemeral
    });

    try {
      let category = interaction.guild.channels.cache.find(
        c => c.name === CONFIG.TICKET_CATEGORY && c.type === ChannelType.GuildCategory
      );

      if (!category) {
        category = await interaction.guild.channels.create({
          name: CONFIG.TICKET_CATEGORY,
          type: ChannelType.GuildCategory
        });
      }

      const supportRole = interaction.guild.roles.cache.find(
        r => r.name === CONFIG.SUPPORT_ROLE
      );

      const ticketNumber = activeTickets.size + 1;
      const ticketChannel = await interaction.guild.channels.create({
        name: `${TICKET_TYPES[ticketType].emoji}-${ticketNumber}-${interaction.user.username}`,
        type: ChannelType.GuildText,
        parent: category.id,
        topic: `Ticket de ${interaction.user.tag} | Type: ${TICKET_TYPES[ticketType].label} | Créé le ${new Date().toLocaleDateString('fr-FR')}`,
        permissionOverwrites: [
          {
            id: interaction.guild.id,
            deny: [PermissionFlagsBits.ViewChannel]
          },
          {
            id: interaction.user.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.AttachFiles
            ]
          },
          ...(supportRole ? [{
            id: supportRole.id,
            allow: [
              PermissionFlagsBits.ViewChannel,
              PermissionFlagsBits.SendMessages,
              PermissionFlagsBits.ReadMessageHistory,
              PermissionFlagsBits.AttachFiles
            ]
          }] : [])
        ]
      });

      activeTickets.set(ticketChannel.id, {
        channelId: ticketChannel.id,
        userId: interaction.user.id,
        type: TICKET_TYPES[ticketType].label,
        createdAt: new Date(),
        claimedBy: null
      });

      const welcomeEmbed = new EmbedBuilder()
        .setColor(TICKET_TYPES[ticketType].color)
        .setAuthor({ 
          name: `Ticket #${ticketNumber} - ${TICKET_TYPES[ticketType].label}`,
          iconURL: interaction.user.displayAvatarURL()
        })
        .setDescription(
          `📖 **Heaven\'s Door s'ouvre devant ${interaction.user}**\n\n` +
          `🖋️ **Contenu de la page :**\n>>> ${reason}\n\n` +
          `Un membre du support est en train de lire votre histoire.\n\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `📚 **Pouvoirs disponibles :**\n` +
          `\`HD!close\` — Refermer le livre\n` +
          `\`HD!add @user\` — Ajouter un lecteur\n` +
          `\`HD!remove @user\` — Retirer un lecteur\n` +
          `\`HD!claim\` — Prendre la plume (support)`
        )
        .addFields(
          { name: '📊 Statut', value: '🟡 En attente', inline: true },
          { name: '⏰ Créé', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: true },
          { name: '🎯 Priorité', value: 'Normale', inline: true }
        )
        .setFooter({ 
          text: 'Heaven\'s Door • "Your life is an open book."', 
          iconURL: client.user.displayAvatarURL() 
        })
        .setTimestamp();

      const controlRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('close_ticket_btn')
          .setLabel('Fermer')
          .setEmoji('🔒')
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId('claim_ticket_btn')
          .setLabel('Prendre en charge')
          .setEmoji('✋')
          .setStyle(ButtonStyle.Success)
      );

      await ticketChannel.send({ 
        content: supportRole ? `${supportRole}` : '@here',
        embeds: [welcomeEmbed],
        components: [controlRow]
      });

      await interaction.editReply({
        content: `✅ Votre ticket a été créé avec succès !\n${ticketChannel}`,
      });

    } catch (error) {
      console.error('Erreur:', error);
      await interaction.editReply({
        content: '❌ Une erreur est survenue lors de la création du ticket.',
      });
    }
  }

  // Bouton Claim
  if (interaction.isButton() && interaction.customId === 'claim_ticket_btn') {
    const ticket = activeTickets.get(interaction.channel.id);
    if (!ticket) {
      return interaction.reply({
        content: '❌ Erreur: Ticket introuvable.',
        flags: 64 // ephemeral
      });
    }

    if (ticket.claimedBy) {
      return interaction.reply({
        content: `❌ Ce ticket est déjà pris en charge par <@${ticket.claimedBy}>`,
        flags: 64 // ephemeral
      });
    }

    ticket.claimedBy = interaction.user.id;

    const claimEmbed = new EmbedBuilder()
      .setColor('#00FF00')
      .setTitle('✅ Ticket pris en charge')
      .setDescription(`${interaction.user} s'occupe maintenant de ce ticket.`)
      .setTimestamp();

    await interaction.reply({ embeds: [claimEmbed] });
    
    try {
      await interaction.channel.setName(`📌-${interaction.channel.name.replace(/^[^-]+-/, '')}`);
    } catch (error) {
      console.error('Erreur renommage:', error);
    }
  }

  // Bouton fermeture rapide
  if (interaction.isButton() && interaction.customId === 'close_ticket_btn') {
    const ticket = activeTickets.get(interaction.channel.id);
    if (!ticket) {
      return interaction.reply({
        content: '❌ Erreur: Ticket introuvable.',
        flags: 64 // ephemeral
      });
    }

    const closeEmbed = new EmbedBuilder()
      .setColor('#FFA500')
      .setTitle('⚠️ Confirmation de fermeture')
      .setDescription('Voulez-vous vraiment fermer ce ticket ?')
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('confirm_close')
        .setLabel('Confirmer')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('confirm_close_transcript')
        .setLabel('Avec transcript')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('cancel_close')
        .setLabel('Annuler')
        .setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply({ embeds: [closeEmbed], components: [row] });
  }

  // Confirmation de fermeture
  if (interaction.isButton() && interaction.customId === 'confirm_close') {
    await closeTicket(interaction, false);
  }

  // Fermeture avec transcript
  if (interaction.isButton() && interaction.customId === 'confirm_close_transcript') {
    await closeTicket(interaction, true);
  }

  // Annulation
  if (interaction.isButton() && interaction.customId === 'cancel_close') {
    try {
      await interaction.update({
        content: '✅ Fermeture annulée.',
        embeds: [],
        components: []
      });
    } catch (error) {
      console.error('Erreur annulation:', error);
    }
  }
});

// Fonction de fermeture de ticket
async function closeTicket(interaction, withTranscript) {
  await interaction.deferUpdate();

  const ticket = activeTickets.get(interaction.channel.id);
  if (!ticket) return;

  const closingEmbed = new EmbedBuilder()
    .setColor('#FF0000')
    .setTitle('🔒 Ticket en cours de fermeture...')
    .setDescription(`Le ticket sera supprimé dans 5 secondes.${withTranscript ? '\n📄 Transcript en cours de génération...' : ''}`)
    .setTimestamp();

  await interaction.editReply({ embeds: [closingEmbed], components: [] });

  // Générer le transcript
  if (withTranscript) {
    const transcriptChannel = interaction.guild.channels.cache.find(
      c => c.name === CONFIG.TRANSCRIPT_CHANNEL
    );

    if (transcriptChannel) {
      const messages = ticketMessages.get(interaction.channel.id) || [];
      const transcript = messages.map(m => 
        `[${m.timestamp.toLocaleString('fr-FR')}] ${m.author}: ${m.content}`
      ).join('\n');

      const transcriptEmbed = new EmbedBuilder()
        .setColor('#5865F2')
        .setTitle(`📄 Transcript - ${interaction.channel.name}`)
        .setDescription(
          `**Utilisateur:** <@${ticket.userId}>\n` +
          `**Type:** ${ticket.type}\n` +
          `**Créé:** <t:${Math.floor(ticket.createdAt.getTime() / 1000)}:F>\n` +
          `**Fermé par:** ${interaction.user}\n` +
          `**Messages:** ${messages.length}`
        )
        .setTimestamp();

      await transcriptChannel.send({ 
        embeds: [transcriptEmbed],
        files: [{
          attachment: Buffer.from(transcript || 'Aucun message'),
          name: `transcript-${interaction.channel.name}-${Date.now()}.txt`
        }]
      });
    }
  }

  // Log
  const logChannel = interaction.guild.channels.cache.find(
    c => c.name === CONFIG.LOG_CHANNEL
  );

  if (logChannel) {
    const duration = Date.now() - ticket.createdAt.getTime();
    const hours = Math.floor(duration / 3600000);
    const minutes = Math.floor((duration % 3600000) / 60000);

    const logEmbed = new EmbedBuilder()
      .setColor('#FF0000')
      .setTitle('📋 Ticket Fermé')
      .addFields(
        { name: '🎫 Ticket', value: interaction.channel.name, inline: true },
        { name: '👤 Utilisateur', value: `<@${ticket.userId}>`, inline: true },
        { name: '🔒 Fermé par', value: `${interaction.user}`, inline: true },
        { name: '📊 Type', value: ticket.type, inline: true },
        { name: '⏱️ Durée', value: `${hours}h ${minutes}m`, inline: true },
        { name: '📄 Transcript', value: withTranscript ? 'Oui' : 'Non', inline: true }
      )
      .setTimestamp();

    await logChannel.send({ embeds: [logEmbed] });
  }

  activeTickets.delete(interaction.channel.id);
  ticketMessages.delete(interaction.channel.id);

  setTimeout(() => {
    interaction.channel.delete().catch(console.error);
  }, 5000);
}

// Connexion du bot
client.login('Ton_Token_Ici');