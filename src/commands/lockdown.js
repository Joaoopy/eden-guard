const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { activateLockdown, deactivateLockdown } = require("../modules/lockdown");
const { replyEmbed } = require("../utils/embed");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("lockdown")
    .setDescription("Ativa ou desativa o lockdown do servidor")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption((opt) =>
      opt.setName("acao")
        .setDescription("Ativar ou desativar")
        .setRequired(true)
        .addChoices({ name: "Ativar", value: "on" }, { name: "Desativar", value: "off" })
    )
    .addStringOption((opt) =>
      opt.setName("motivo").setDescription("Motivo do lockdown (opcional)")
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const acao = interaction.options.getString("acao");
    const motivo = interaction.options.getString("motivo") || (acao === "on" ? "Lockdown ativado manualmente" : "Lockdown encerrado");

    const result = acao === "on"
      ? await activateLockdown(interaction.guild, motivo)
      : await deactivateLockdown(interaction.guild, motivo);

    if (!result.success) {
      return interaction.editReply({ content: `⚠️ ${result.message}` });
    }

    const isOn = acao === "on";
    return interaction.editReply({
      embeds: [replyEmbed({
        title: isOn ? "🔒 Lockdown Ativado" : "🔓 Lockdown Desativado",
        description: isOn
          ? `${result.locked} canais foram trancados.\n**Motivo:** ${motivo}`
          : `${result.unlocked} canais foram liberados.\n**Motivo:** ${motivo}`,
        color: isOn ? 0xff0000 : 0x00cc66,
      })],
    });
  },
};
