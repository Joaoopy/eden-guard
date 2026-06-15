# EdenGuard — Bot Anti-Raid para Discord

Bot modular de proteção para servidores Discord, construído com discord.js v14 e SQLite.

---

## Estrutura de Pastas

```
eden-guard/
├── src/
│   ├── index.js              # Entry point — inicializa o client e carrega módulos
│   ├── database.js           # Conexão e setup do SQLite
│   ├── config.js             # Configurações padrão (fallback)
│   │
│   ├── modules/
│   │   ├── antiRaid.js       # Detecção de mass-join
│   │   ├── antiSpam.js       # Anti-spam de mensagens/menções
│   │   ├── accountFilter.js  # Filtro de contas novas
│   │   └── lockdown.js       # Lockdown automático de canais
│   │
│   ├── handlers/
│   │   ├── commandHandler.js # Carrega e registra slash commands
│   │   └── eventHandler.js   # Carrega eventos dinamicamente
│   │
│   ├── commands/
│   │   ├── antiraid.js       # /antiraid config | status | test
│   │   ├── lockdown.js       # /lockdown [on|off]
│   │   └── whitelist.js      # /whitelist add | remove | list
│   │
│   ├── events/
│   │   ├── guildMemberAdd.js
│   │   ├── messageCreate.js
│   │   └── ready.js
│   │
│   └── utils/
│       ├── logger.js         # Logger com timestamp e cores
│       ├── embed.js          # Helper pra criar embeds padrão
│       └── permissions.js    # Verifica permissões do bot
│
├── data/
│   └── guard.db              # Banco SQLite (criado automaticamente)
│
├── .env                      # TOKEN, CLIENT_ID
├── package.json
└── deploy-commands.js        # Script pra registrar slash commands na API
```

---

## Setup

```bash
npm install discord.js better-sqlite3 dotenv
```

`.env`:
```
TOKEN=seu_token_aqui
CLIENT_ID=id_do_bot_aqui
```

Registrar comandos (rodar uma vez):
```bash
node deploy-commands.js
```

Iniciar:
```bash
node src/index.js
```
