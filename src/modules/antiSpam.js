const { getGuildConfig, isWhitelisted, logAction } = require("../database");
const { sendLog } = require("../utils/embed");
const logger = require("../utils/logger");

// Mapa: `${guildId}-${userId}` => array de timestamps de mensagens
const messageTracker = new Map();

async function handleAntiSpam(message) {
  if (!message.guild || message.author.bot) return;

  const { guild, author, member } = message;
  const config = getGuildConfig(guild.id);

  if (!config.spam_enabled) return;
  if (isWhitelisted(guild.id, author.id, member ? [...member.roles.cache.keys()] : [])) return;

  const key = `${guild.id}-${author.id}`;
  const now = Date.now();
  const windowMs = config.spam_interval * 1000;

  if (!messageTracker.has(key)) messageTracker.set(key, []);

  const tracker = messageTracker.get(key);
  tracker.push(now);

  const recent = tracker.filter((t) => now - t < windowMs);
  messageTracker.set(key, recent);

  if (recent.length >= config.spam_limit) {
    logger.warn(`[AntiSpam] Spam detectado: ${author.tag} em ${guild.name}`);

    // Limpa tracker pra evitar loop
    messageTracker.set(key, []);

    // Tenta deletar mensagens recentes do usuário no canal
    try {
      const messages = await message.channel.messages.fetch({ limit: 20 });
      const userMessages = messages.filter((m) => m.author.id === author.id);
      if (userMessages.size > 0) await message.channel.bulkDelete(userMessages, true);
    } catch (err) {
      logger.warn(`[AntiSpam] Não foi possível deletar mensagens: ${err.message}`);
    }

    await applySpamAction(member, config, guild, author);

    await sendLog(guild, config.log_channel, {
      title: "🚫 Spam Detectado",
      description: `**${author.tag}** enviou **${recent.length} mensagens** em **${config.spam_interval}s**.`,
      color: 0xff6600,
      fields: [
        { name: "Usuário", value: `<@${author.id}>`, inline: true },
        { name: "Ação", value: config.spam_action.toUpperCase(), inline: true },
        { name: "Canal", value: `<#${message.channel.id}>`, inline: true },
      ],
    });
  }
}

async function applySpamAction(member, config, guild, author) {
  const reason = "EdenGuard: Spam detectado — ação automática";

  if (!member) return;

  try {
    switch (config.spam_action) {
      case "ban":
        await member.ban({ reason });
        logAction(guild.id, "ban", author.id, reason);
        break;
      case "kick":
        await member.kick(reason);
        logAction(guild.id, "kick", author.id, reason);
        break;
      case "mute":
        await member.timeout(30 * 60 * 1000, reason); // 30 min
        logAction(guild.id, "timeout", author.id, reason);
        break;
    }
  } catch (err) {
    logger.error(`[AntiSpam] Erro ao aplicar ação em ${author.tag}:`, err.message);
  }
}

module.exports = { handleAntiSpam };
