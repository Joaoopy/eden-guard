const { handleAntiSpam } = require("../modules/antiSpam");

module.exports = {
  name: "messageCreate",
  once: false,
  async execute(message) {
    if (message.author?.bot) return;
    await handleAntiSpam(message);
  },
};
