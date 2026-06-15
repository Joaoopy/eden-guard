const { handleAntiRaid } = require("../modules/antiRaid");
const { handleAccountFilter } = require("../modules/accountFilter");

module.exports = {
  name: "guildMemberAdd",
  once: false,
  async execute(member) {
    await handleAccountFilter(member); // Verifica idade da conta primeiro
    await handleAntiRaid(member);      // Depois verifica se é raid
  },
};
