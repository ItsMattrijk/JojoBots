const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, StreamType } = require('@discordjs/voice');
const { spawn } = require('child_process');
const yts = require('yt-search');
const path = require('path');

// Configuration
const TOKEN = 'Ton_Token_Ici';
const PREFIX = 'E!';
const YT_DLP_PATH = path.join(__dirname, 'yt-dlp.exe');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

// Structure pour stocker les queues par serveur
const serverQueues = new Map();

class MusicQueue {
  constructor(voiceChannel, textChannel) {
    this.voiceChannel = voiceChannel;
    this.textChannel = textChannel;
    this.connection = null;
    this.player = createAudioPlayer();
    this.songs = [];
    this.volume = 0.5;
    this.isPlaying = false;
    this.currentSong = null;
    this.act = 1;
  }
}

// Fonction pour valider une URL YouTube
function isValidYouTubeUrl(url) {
  const regex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[a-zA-Z0-9_-]{11}/;
  return regex.test(url);
}

client.once('ready', () => {
  console.log('🎵 KOICHI-KUN! Echoes ACT 3 est prêt! 3 FREEZE!');
  client.user.setActivity('!help | ACT 1 → 2 → 3', { type: 'LISTENING' });
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const command = args.shift().toLowerCase();

  try {
    switch (command) {
      case 'play':
      case 'p':
        await play(message, args);
        break;
      case 'skip':
      case 's':
        await skip(message);
        break;
      case 'stop':
        await stop(message);
        break;
      case 'queue':
      case 'q':
        await showQueue(message);
        break;
      case 'pause':
        await pause(message);
        break;
      case 'resume':
        await resume(message);
        break;
      case 'volume':
      case 'vol':
        await setVolume(message, args);
        break;
      case 'nowplaying':
      case 'np':
        await nowPlaying(message);
        break;
      case 'act':
        await changeAct(message, args);
        break;
      case 'help':
        await showHelp(message);
        break;
      default:
        message.reply('❌ **S-H-I-T!** Commande inconnue! Utilise `!help`');
    }
  } catch (error) {
    console.error(error);
    message.reply('❌ **BEEETCH!** Une erreur est survenue!');
  }
});

async function play(message, args) {
  const voiceChannel = message.member.voice.channel;
  if (!voiceChannel) {
    return message.reply('❌ **KOICHI-KUN!** Tu dois être dans un salon vocal! ACT 1 ne peut pas se manifester!');
  }

  const permissions = voiceChannel.permissionsFor(message.client.user);
  if (!permissions.has('Connect') || !permissions.has('Speak')) {
    return message.reply('❌ **DORARARARARA!** Je n\'ai pas les permissions nécessaires!');
  }

  if (!args.length) {
    return message.reply('❌ **Echoes ACT 1:** Donne-moi une URL YouTube ou un terme de recherche!');
  }

  const searchQuery = args.join(' ');
  let videoInfo;
  let url;

  try {
    await message.channel.sendTyping();

    if (isValidYouTubeUrl(searchQuery)) {
      url = searchQuery;
      // Rechercher les infos via yt-search pour éviter d'utiliser yt-dlp ici
      const video = await yts({ videoId: url.match(/(?:v=|\/)([\w-]{11})/)[1] });
      videoInfo = {
        title: video.title,
        url: video.url,
        duration: video.timestamp,
        thumbnail: video.thumbnail,
      };
    } else {
      // Recherche avec yt-search
      const searchResults = await yts(searchQuery);
      
      if (!searchResults.videos || !searchResults.videos.length) {
        return message.reply('❌ **ACT 2:** Aucun résultat trouvé! Le son ne peut pas être créé!');
      }

      const video = searchResults.videos[0];
      url = video.url;
      
      videoInfo = {
        title: video.title,
        url: video.url,
        duration: video.timestamp,
        thumbnail: video.thumbnail,
      };
    }
  } catch (error) {
    console.error('Erreur lors de la recherche:', error);
    return message.reply('❌ **BAKYARO!** Impossible de récupérer cette vidéo!');
  }

  const song = {
    title: videoInfo.title,
    url: videoInfo.url,
    duration: videoInfo.duration,
    thumbnail: videoInfo.thumbnail,
    requester: message.author.tag,
  };

  let serverQueue = serverQueues.get(message.guild.id);

  if (!serverQueue) {
    serverQueue = new MusicQueue(voiceChannel, message.channel);
    serverQueues.set(message.guild.id, serverQueue);
    serverQueue.songs.push(song);

    try {
      const connection = joinVoiceChannel({
        channelId: voiceChannel.id,
        guildId: message.guild.id,
        adapterCreator: message.guild.voiceAdapterCreator,
      });

      serverQueue.connection = connection;
      connection.subscribe(serverQueue.player);

      const embed = new EmbedBuilder()
        .setColor('#9C27B0')
        .setTitle('🎵 **ECHOES ACT 1: S·H·I·T**')
        .setDescription(`Le Stand se matérialise!\n\n**Maintenant en lecture:**\n[${song.title}](${song.url})`)
        .setThumbnail(song.thumbnail)
        .setFooter({ text: `Demandé par ${song.requester} | ACT ${serverQueue.act}` });

      message.channel.send({ embeds: [embed] });
      playSong(message.guild.id);
    } catch (error) {
      console.error(error);
      serverQueues.delete(message.guild.id);
      return message.reply('❌ **ACT 3 FREEZE!** Impossible de rejoindre le salon vocal!');
    }
  } else {
    serverQueue.songs.push(song);
    const embed = new EmbedBuilder()
      .setColor('#7B1FA2')
      .setTitle('➕ **ECHOES ACT 2: REVERB**')
      .setDescription(`Son ajouté à la queue!\n\n[${song.title}](${song.url})`)
      .setThumbnail(song.thumbnail)
      .setFooter({ text: `Position: ${serverQueue.songs.length} | Demandé par ${song.requester}` });

    message.channel.send({ embeds: [embed] });
  }
}

async function playSong(guildId) {
  const serverQueue = serverQueues.get(guildId);
  if (!serverQueue || !serverQueue.songs.length) {
    if (serverQueue?.connection) {
      serverQueue.connection.destroy();
      serverQueues.delete(guildId);
    }
    return;
  }

  const song = serverQueue.songs[0];
  serverQueue.currentSong = song;
  serverQueue.isPlaying = true;

  console.log('🎵 Lecture de:', song.title);

  try {
    // Utiliser yt-dlp.exe directement avec spawn
    const ytDlpProcess = spawn(YT_DLP_PATH, [
      '-f', 'bestaudio',
      '-o', '-',
      '--no-warnings',
      '--no-playlist',
      '--extract-audio',
      '--audio-format', 'opus',
      '--no-check-certificate',
      song.url
    ], {
      windowsHide: true
    });

    const resource = createAudioResource(ytDlpProcess.stdout, {
      inputType: StreamType.OggOpus,
      inlineVolume: true,
    });
    
    resource.volume.setVolume(serverQueue.volume);

    serverQueue.player.play(resource);

    serverQueue.player.once(AudioPlayerStatus.Idle, () => {
      serverQueue.songs.shift();
      playSong(guildId);
    });

    serverQueue.player.on('error', (error) => {
      console.error('Erreur player:', error);
      serverQueue.textChannel.send('❌ **MUDA MUDA!** Erreur de lecture!');
      serverQueue.songs.shift();
      playSong(guildId);
    });

    ytDlpProcess.stderr.on('data', (data) => {
      console.error('yt-dlp error:', data.toString());
    });

  } catch (error) {
    console.error('Erreur stream:', error);
    serverQueue.textChannel.send('❌ **ACT 3!** Impossible de lire cette vidéo!');
    serverQueue.songs.shift();
    playSong(guildId);
  }
}

async function skip(message) {
  const serverQueue = serverQueues.get(message.guild.id);
  if (!serverQueue || !serverQueue.isPlaying) {
    return message.reply('❌ **OI JOSUKE!** Aucune musique en cours!');
  }

  const embed = new EmbedBuilder()
    .setColor('#E91E63')
    .setTitle('⏭️ **ECHOES ACT 3: THREE FREEZE!**')
    .setDescription(`**${serverQueue.currentSong.title}** a été gelé et skip!`)
    .setFooter({ text: 'Let\'s kill da ho! BEEETCH!' });

  message.channel.send({ embeds: [embed] });
  serverQueue.player.stop();
}

async function stop(message) {
  const serverQueue = serverQueues.get(message.guild.id);
  if (!serverQueue) {
    return message.reply('❌ **YARE YARE DAZE...** Aucune musique en cours!');
  }

  const embed = new EmbedBuilder()
    .setColor('#F44336')
    .setTitle('⏹️ **ECHOES: REQUIEM**')
    .setDescription('Le Stand retourne dans Koichi-kun!\nLa queue a été vidée!')
    .setFooter({ text: 'Sayonara! Morioh-Cho!' });

  message.channel.send({ embeds: [embed] });
  serverQueue.songs = [];
  serverQueue.player.stop();
  serverQueue.connection.destroy();
  serverQueues.delete(message.guild.id);
}

async function showQueue(message) {
  const serverQueue = serverQueues.get(message.guild.id);
  if (!serverQueue || !serverQueue.songs.length) {
    return message.reply('❌ **WRYYYYY!** La queue est vide!');
  }

  const queueList = serverQueue.songs
    .slice(0, 10)
    .map((song, index) => `**${index + 1}.** [${song.title}](${song.url}) - *${song.requester}*`)
    .join('\n');

  const embed = new EmbedBuilder()
    .setColor('#673AB7')
    .setTitle(`🎵 **ECHOES ACT ${serverQueue.act}: QUEUE**`)
    .setDescription(`**En cours:**\n[${serverQueue.currentSong.title}](${serverQueue.currentSong.url})\n\n**À venir:**\n${queueList}`)
    .setFooter({ text: `${serverQueue.songs.length} son(s) dans la queue | Koichi's Bizarre Adventure` });

  message.channel.send({ embeds: [embed] });
}

async function pause(message) {
  const serverQueue = serverQueues.get(message.guild.id);
  if (!serverQueue || !serverQueue.isPlaying) {
    return message.reply('❌ Aucune musique en cours!');
  }

  serverQueue.player.pause();
  message.reply('⏸️ **ACT 3 FREEZE!** Musique mise en pause!');
}

async function resume(message) {
  const serverQueue = serverQueues.get(message.guild.id);
  if (!serverQueue) {
    return message.reply('❌ Aucune musique en cours!');
  }

  serverQueue.player.unpause();
  message.reply('▶️ **ECHOES ACT 1!** La musique reprend!');
}

async function setVolume(message, args) {
  const serverQueue = serverQueues.get(message.guild.id);
  if (!serverQueue) {
    return message.reply('❌ Aucune musique en cours!');
  }

  const volume = parseInt(args[0]);
  if (isNaN(volume) || volume < 0 || volume > 100) {
    return message.reply('❌ Utilise un volume entre 0 et 100!');
  }

  serverQueue.volume = volume / 100;
  message.reply(`🔊 **ACT 2 REVERB!** Volume réglé à ${volume}%!`);
}

async function nowPlaying(message) {
  const serverQueue = serverQueues.get(message.guild.id);
  if (!serverQueue || !serverQueue.currentSong) {
    return message.reply('❌ Aucune musique en cours!');
  }

  const song = serverQueue.currentSong;
  const embed = new EmbedBuilder()
    .setColor('#9C27B0')
    .setTitle('🎵 **ECHOES: NOW PLAYING**')
    .setDescription(`[${song.title}](${song.url})`)
    .setThumbnail(song.thumbnail)
    .addFields(
      { name: 'Demandé par', value: song.requester, inline: true },
      { name: 'ACT', value: `${serverQueue.act}`, inline: true }
    );

  message.channel.send({ embeds: [embed] });
}

async function changeAct(message, args) {
  const serverQueue = serverQueues.get(message.guild.id);
  if (!serverQueue) {
    return message.reply('❌ **OI!** Echoes n\'est pas manifesté!');
  }

  const act = parseInt(args[0]);
  if (![1, 2, 3].includes(act)) {
    return message.reply('❌ Choisis ACT 1, 2 ou 3!');
  }

  serverQueue.act = act;
  const actMessages = {
    1: '**ECHOES ACT 1!** Mode son basique activé! *Piii piii*',
    2: '**ECHOES ACT 2: REVERB!** Mode son amplifier activé! *DOOOOON*',
    3: '**ECHOES ACT 3: THREE FREEZE!** OK MASTER, LET\'S KILL DA HO! BEEETCH!',
  };

  message.reply(`✨ ${actMessages[act]}`);
}

async function showHelp(message) {
  const embed = new EmbedBuilder()
    .setColor('#9C27B0')
    .setTitle('🎵 **ECHOES - Commandes du Stand**')
    .setDescription('**Koichi\'s Musical Stand!**')
    .addFields(
      { name: '🎵 **ACT 1: Lecture**', value: '`!play <url/recherche>` - Joue une musique\n`!p` - Raccourci', inline: false },
      { name: '⏭️ **ACT 2: Contrôle**', value: '`!skip` - Skip la musique\n`!pause` - Pause\n`!resume` - Reprend\n`!stop` - Arrête tout', inline: false },
      { name: '📋 **ACT 3: Info**', value: '`!queue` - Affiche la queue\n`!nowplaying` ou `!np` - Musique actuelle\n`!volume <0-100>` - Change le volume', inline: false },
      { name: '✨ **Stand Evolution**', value: '`!act <1/2/3>` - Change l\'ACT d\'Echoes\n`!help` - Affiche cette aide', inline: false }
    )
    .setFooter({ text: 'KOICHI-KUN! | Made with 💜 by a Stand User' });

  message.channel.send({ embeds: [embed] });
}

client.login(TOKEN);