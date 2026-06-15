const { getGuildConfig, isWhitelisted, logAction } = require("../database");
const { sendLog } = require("../utils/embed");
const logger = require("../utils/logger");

async function handleAccountFilter(member) {
  const { guild } = member;
  const config = getGuildConfig(guild.id);

  if (!config.newaccount_enabled) return;
  if (isWhitelisted(guild.id, member.id, [])) return;

  const accountAge = Date.now() - member.user.createdTimestamp;
  const minAgeMs = config.newaccount_min_age * 24 * 60 * 60 * 1000;

  if (accountAge >= minAgeMs) return; // conta velha o suficiente, libera

  const ageDays = Math.floor(accountAge / (1000 * 60 * 60 * 24));
  logger.warn(
    `[AccountFilter] Conta nova detectada: ${member.user.tag} (${ageDays} dias) em ${guild.name}`
  );

  await applyAccountAction(member, config, guild, ageDays);

  await sendLog(guild, config.log_channel, {
    title: "🆕 Conta Nova Bloqueada",
    description: `**${member.user.tag}** tem apenas **${ageDays} dia(s)** de conta (mínimo: ${config.newaccount_min_age} dias).`,
    color: 0xffcc00,
    fields: [
      { name: "Usuário", value: `<@${member.id}>`, inline: true },
      { name: "Idade da conta", value: `${ageDays} dia(s)`, inline: true },
      { name: "Ação", value: config.newaccount_action.toUpperCase(), inline: true },
    ],
  });
}

async function applyAccountAction(member, config, guild, ageDays) {
  const reason = `EdenGuard: Conta com apenas ${ageDays} dia(s) (mínimo: ${config.newaccount_min_age})`;

  try {
    switch (config.newaccount_action) {
      case "ban":
        await member.ban({ reason });
        logAction(guild.id, "ban", member.id, reason);
        break;
      case "kick":
        await member.kick(reason);
        logAction(guild.id, "kick", member.id, reason);
        break;
      case "mute":
        await member.timeout(60 * 60 * 1000, reason);
        logAction(guild.id, "timeout", member.id, reason);
        break;
    }
  } catch (err) {
    logger.error(`[AccountFilter] Erro ao aplicar ação em ${member.user.tag}:`, err.message);
  }
}

module.exports = { handleAccountFilter };
