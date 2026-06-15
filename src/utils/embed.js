const { EmbedBuilder } = require("discord.js");
const logger = require("./logger");

/**
 * Envia um embed de log no canal configurado da guild.
 * @param {Guild} guild
 * @param {string|null} logChannelId
 * @param {{ title, description, color, fields }} options
 */
async function sendLog(guild, logChannelId, { title, description, color = 0x5865f2, fields = [] }) {
  if (!logChannelId) return;

  const channel = guild.channels.cache.get(logChannelId);
  if (!channel) {
    logger.warn(`[sendLog] Canal de log não encontrado: ${logChannelId}`);
    return;
  }

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color)
    .setTimestamp()
    .setFooter({ text: "EdenGuard", iconURL: guild.client.user.displayAvatarURL() });

  if (fields.length) embed.addFields(fields);

  try {
    await channel.send({ embeds: [embed] });
  } catch (err) {
    logger.error(`[sendLog] Erro ao enviar log:`, err.message);
  }
}

/**
 * Cria um embed de resposta padrão pra slash commands.
 */
function replyEmbed({ title, description, color = 0x5865f2, fields = [] }) {
  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(description)
    .setColor(color)
    .setTimestamp();

  if (fields.length) embed.addFields(fields);
  return embed;
}

module.exports = { sendLog, replyEmbed };
