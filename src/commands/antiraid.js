const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { getGuildConfig, updateGuildConfig } = require("../database");
const { replyEmbed } = require("../utils/embed");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("antiraid")
    .setDescription("Gerencia as configurações de proteção anti-raid")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((sub) =>
      sub.setName("status").setDescription("Mostra as configurações atuais do servidor")
    )
    .addSubcommand((sub) =>
      sub
        .setName("config")
        .setDescription("Altera as configurações do bot")
        .addStringOption((opt) =>
          opt.setName("modulo")
            .setDescription("Módulo a configurar")
            .setRequired(true)
            .addChoices(
              { name: "Anti-Raid", value: "raid" },
              { name: "Anti-Spam", value: "spam" },
              { name: "Filtro de contas novas", value: "newaccount" }
            )
        )
        .addStringOption((opt) =>
          opt.setName("acao")
            .setDescription("Ação ao detectar violação")
            .addChoices(
              { name: "Kick", value: "kick" },
              { name: "Ban", value: "ban" },
              { name: "Mute (timeout)", value: "mute" }
            )
        )
        .addIntegerOption((opt) =>
          opt.setName("limite").setDescription("Threshold/quantidade limite").setMinValue(1).setMaxValue(100)
        )
        .addIntegerOption((opt) =>
          opt.setName("intervalo").setDescription("Janela de tempo em segundos").setMinValue(1).setMaxValue(300)
        )
        .addBooleanOption((opt) =>
          opt.setName("ativo").setDescription("Ativar ou desativar o módulo")
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("logchannel")
        .setDescription("Define o canal de logs")
        .addChannelOption((opt) =>
          opt.setName("canal").setDescription("Canal para receber os logs").setRequired(true)
        )
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const config = getGuildConfig(interaction.guild.id);

    if (sub === "status") {
      const embed = replyEmbed({
        title: "🛡️ EdenGuard — Status",
        description: `Configurações ativas para **${interaction.guild.name}**`,
        color: 0x5865f2,
        fields: [
          {
            name: "🚨 Anti-Raid",
            value: `Status: ${config.raid_enabled ? "✅ Ativo" : "❌ Inativo"}\nThreshold: ${config.raid_threshold} joins / ${config.raid_interval}s\nAção: ${config.raid_action.toUpperCase()}`,
            inline: true,
          },
          {
            name: "🚫 Anti-Spam",
            value: `Status: ${config.spam_enabled ? "✅ Ativo" : "❌ Inativo"}\nLimite: ${config.spam_limit} msgs / ${config.spam_interval}s\nAção: ${config.spam_action.toUpperCase()}`,
            inline: true,
          },
          {
            name: "🆕 Filtro de Contas",
            value: `Status: ${config.newaccount_enabled ? "✅ Ativo" : "❌ Inativo"}\nMínimo: ${config.newaccount_min_age} dias\nAção: ${config.newaccount_action.toUpperCase()}`,
            inline: true,
          },
          {
            name: "🔒 Lockdown",
            value: config.lockdown_active ? "⚠️ ATIVO" : "✅ Inativo",
            inline: true,
          },
          {
            name: "📋 Canal de Logs",
            value: config.log_channel ? `<#${config.log_channel}>` : "Não configurado",
            inline: true,
          },
        ],
      });
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === "logchannel") {
      const canal = interaction.options.getChannel("canal");
      updateGuildConfig(interaction.guild.id, { log_channel: canal.id });
      return interaction.reply({
        embeds: [replyEmbed({ title: "✅ Canal de logs definido", description: `Logs serão enviados em <#${canal.id}>.`, color: 0x00cc66 })],
        ephemeral: true,
      });
    }

    if (sub === "config") {
      const modulo = interaction.options.getString("modulo");
      const acao = interaction.options.getString("acao");
      const limite = interaction.options.getInteger("limite");
      const intervalo = interaction.options.getInteger("intervalo");
      const ativo = interaction.options.getBoolean("ativo");

      const updates = {};
      const prefix = modulo; // raid | spam | newaccount

      if (ativo !== null) updates[`${prefix}_enabled`] = ativo ? 1 : 0;
      if (acao) updates[`${prefix}_action`] = acao;
      if (limite !== null) {
        if (prefix === "newaccount") updates[`${prefix}_min_age`] = limite;
        else updates[`${prefix}_threshold`] = limite;
      }
      if (intervalo !== null && prefix !== "newaccount") updates[`${prefix}_interval`] = intervalo;

      if (Object.keys(updates).length === 0) {
        return interaction.reply({ content: "❌ Nenhuma alteração fornecida.", ephemeral: true });
      }

      updateGuildConfig(interaction.guild.id, updates);
      return interaction.reply({
        embeds: [replyEmbed({ title: "✅ Configuração atualizada", description: `Módulo **${modulo}** atualizado com sucesso.`, color: 0x00cc66 })],
        ephemeral: true,
      });
    }
  },
};
