const { PermissionFlagsBits, ChannelType } = require("discord.js");
const { getGuildConfig, updateGuildConfig, logAction } = require("../database");
const { sendLog } = require("../utils/embed");
const logger = require("../utils/logger");

async function activateLockdown(guild, reason = "Lockdown manual") {
  const config = getGuildConfig(guild.id);
  if (config.lockdown_active) return { success: false, message: "Lockdown já está ativo." };

  const everyone = guild.roles.everyone;
  const textChannels = guild.channels.cache.filter(
    (c) => c.type === ChannelType.GuildText
  );

  let locked = 0;
  for (const [, channel] of textChannels) {
    try {
      await channel.permissionOverwrites.edit(everyone, {
        SendMessages: false,
      });
      locked++;
    } catch (err) {
      logger.warn(`[Lockdown] Não foi possível trancar #${channel.name}: ${err.message}`);
    }
  }

  updateGuildConfig(guild.id, { lockdown_active: 1 });
  logAction(guild.id, "lockdown_on", null, reason);

  await sendLog(guild, config.log_channel, {
    title: "🔒 Lockdown Ativado",
    description: `**${locked} canais** foram trancados.\n**Motivo:** ${reason}`,
    color: 0xff0000,
  });

  logger.warn(`[Lockdown] Ativado em ${guild.name} — ${locked} canais trancados.`);
  return { success: true, locked };
}

async function deactivateLockdown(guild, reason = "Lockdown encerrado") {
  const config = getGuildConfig(guild.id);
  if (!config.lockdown_active) return { success: false, message: "Nenhum lockdown ativo." };

  const everyone = guild.roles.everyone;
  const textChannels = guild.channels.cache.filter(
    (c) => c.type === ChannelType.GuildText
  );

  let unlocked = 0;
  for (const [, channel] of textChannels) {
    try {
      await channel.permissionOverwrites.edit(everyone, {
        SendMessages: null, // Remove override, volta ao padrão da role
      });
      unlocked++;
    } catch (err) {
      logger.warn(`[Lockdown] Não foi possível destrancar #${channel.name}: ${err.message}`);
    }
  }

  updateGuildConfig(guild.id, { lockdown_active: 0 });
  logAction(guild.id, "lockdown_off", null, reason);

  await sendLog(guild, config.log_channel, {
    title: "🔓 Lockdown Encerrado",
    description: `**${unlocked} canais** foram liberados.\n**Motivo:** ${reason}`,
    color: 0x00cc66,
  });

  logger.info(`[Lockdown] Desativado em ${guild.name} — ${unlocked} canais liberados.`);
  return { success: true, unlocked };
}

module.exports = { activateLockdown, deactivateLockdown };
