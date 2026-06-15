require("dotenv").config();
const { Client, GatewayIntentBits, Partials, Collection } = require("discord.js");
const { loadCommands } = require("./handlers/commandHandler");
const { loadEvents } = require("./handlers/eventHandler");
const { initDatabase } = require("./database");
const logger = require("./utils/logger");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

client.commands = new Collection();

(async () => {
  try {
    await initDatabase();
    logger.info("Banco de dados inicializado.");

    loadCommands(client);
    loadEvents(client);

    await client.login(process.env.TOKEN);
  } catch (err) {
    logger.error("Erro ao inicializar o bot:", err);
    process.exit(1);
  }
})();
