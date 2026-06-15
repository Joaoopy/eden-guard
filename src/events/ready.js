const logger = require("../utils/logger");
const { ActivityType } = require("discord.js");

module.exports = {
  name: "ready",
  once: true,
  async execute(client) {
    logger.info(`EdenGuard online como ${client.user.tag}`);
    logger.info(`Monitorando ${client.guilds.cache.size} servidor(es).`);

    client.user.setPresence({
      activities: [{ name: "o servidor 👁️", type: ActivityType.Watching }],
      status: "online",
    });

    // Handler de slash commands
    client.on("interactionCreate", async (interaction) => {
      if (!interaction.isChatInputCommand()) return;

      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      try {
        await command.execute(interaction);
      } catch (err) {
        logger.error(`Erro ao executar /${interaction.commandName}:`, err);
        const msg = { content: "❌ Ocorreu um erro ao executar esse comando.", ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(msg);
        } else {
          await interaction.reply(msg);
        }
      }
    });
  },
};
