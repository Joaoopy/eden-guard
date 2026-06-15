const { getGuildConfig, isWhitelisted, logAction } = require("../database");
const { sendLog } = require("../utils/embed");
const logger = require("../utils/logger");

// Mapa: guildId => array de timestamps de join recentes
const joinTracker = new Map();

async function handleAntiRaid(member) {
  const { guild } = member;
  const config = getGuildConfig(guild.id);

  if (!config.raid_enabled) return;
  if (isWhitelisted(guild.id, member.id, [...member.roles.cache.keys()])) return;

  const now = Date.now();
  const windowMs = config.raid_interval * 1000;

  // Inicializa tracker da guild se necessário
  if (!joinTracker.has(guild.id)) joinTracker.set(guild.id, []);

  const tracker = joinTracker.get(guild.id);
  tracker.push(now);

  // Remove joins fora da janela de tempo
  const recent = tracker.filter((t) => now - t < windowMs);
  joinTracker.set(guild.id, recent);

  logger.info(`[AntiRaid] ${guild.name} — ${recent.length} joins nos últimos ${config.raid_interval}s`);

  if (recent.length >= config.raid_threshold) {
    logger.warn(`[AntiRaid] RAID DETECTADO em ${guild.name}! Ativando resposta...`);

    // Limpa o tracker pra não ficar spammando ações
    joinTracker.set(guild.id, []);

    await applyRaidAction(member, config, guild);

    await sendLog(guild, config.log_channel, {
      title: "⚠️ Raid Detectado",
      description: `**${recent.length} membros** entraram em menos de **${config.raid_interval} segundos**.`,
      color: 0xff0000,
      fields: [
        { name: "Ação tomada", value: config.raid_action.toUpperCase(), inline: true },
        { name: "Alvo", value: `${member.user.tag}`, inline: true },
      ],
    });
  }
}

async function applyRaidAction(member, config, guild) {
  const reason = "EdenGuard: Raid detectado — ação automática";

  try {
    switch (config.raid_action) {
      case "ban":
        await member.ban({ reason });
        logAction(guild.id, "ban", member.id, reason);
        break;
      case "kick":
        await member.kick(reason);
        logAction(guild.id, "kick", member.id, reason);
        break;
      case "mute":
        // Timeout de 1 hora
        await member.timeout(60 * 60 * 1000, reason);
        logAction(guild.id, "timeout", member.id, reason);
        break;
      default:
        logger.warn(`[AntiRaid] Ação desconhecida: ${config.raid_action}`);
    }
  } catch (err) {
    logger.error(`[AntiRaid] Erro ao aplicar ação em ${member.user.tag}:`, err.message);
  }
}

module.exports = { handleAntiRaid };
