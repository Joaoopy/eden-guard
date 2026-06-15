const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { getDb } = require("../database");
const { replyEmbed } = require("../utils/embed");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("whitelist")
    .setDescription("Gerencia a whitelist do bot (usuários e cargos isentos)")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand((sub) =>
      sub.setName("list").setDescription("Lista os itens na whitelist")
    )
    .addSubcommand((sub) =>
      sub.setName("adduser")
        .setDescription("Adiciona um usuário à whitelist")
        .addUserOption((opt) => opt.setName("usuario").setDescription("Usuário").setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName("addrole")
        .setDescription("Adiciona um cargo à whitelist")
        .addRoleOption((opt) => opt.setName("cargo").setDescription("Cargo").setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName("remove")
        .setDescription("Remove um item da whitelist pelo ID")
        .addStringOption((opt) => opt.setName("id").setDescription("ID do usuário ou cargo").setRequired(true))
    ),

  async execute(interaction) {
    const db = getDb();
    const guildId = interaction.guild.id;
    const sub = interaction.options.getSubcommand();

    if (sub === "list") {
      const items = db.prepare("SELECT * FROM whitelist WHERE guild_id = ?").all(guildId);
      if (!items.length) {
        return interaction.reply({ content: "A whitelist está vazia.", ephemeral: true });
      }
      const desc = items.map((i) => `• \`${i.target_id}\` — ${i.type === "user" ? "👤 Usuário" : "🎭 Cargo"}`).join("\n");
      return interaction.reply({
        embeds: [replyEmbed({ title: "📋 Whitelist", description: desc, color: 0x5865f2 })],
        ephemeral: true,
      });
    }

    if (sub === "adduser") {
      const user = interaction.options.getUser("usuario");
      db.prepare("INSERT OR IGNORE INTO whitelist (guild_id, type, target_id) VALUES (?, 'user', ?)").run(guildId, user.id);
      return interaction.reply({
        embeds: [replyEmbed({ title: "✅ Adicionado", description: `<@${user.id}> está na whitelist.`, color: 0x00cc66 })],
        ephemeral: true,
      });
    }

    if (sub === "addrole") {
      const role = interaction.options.getRole("cargo");
      db.prepare("INSERT OR IGNORE INTO whitelist (guild_id, type, target_id) VALUES (?, 'role', ?)").run(guildId, role.id);
      return interaction.reply({
        embeds: [replyEmbed({ title: "✅ Adicionado", description: `<@&${role.id}> está na whitelist.`, color: 0x00cc66 })],
        ephemeral: true,
      });
    }

    if (sub === "remove") {
      const targetId = interaction.options.getString("id");
      const res = db.prepare("DELETE FROM whitelist WHERE guild_id = ? AND target_id = ?").run(guildId, targetId);
      if (res.changes === 0) {
        return interaction.reply({ content: "❌ ID não encontrado na whitelist.", ephemeral: true });
      }
      return interaction.reply({
        embeds: [replyEmbed({ title: "✅ Removido", description: `\`${targetId}\` removido da whitelist.`, color: 0x00cc66 })],
        ephemeral: true,
      });
    }
  },
};
