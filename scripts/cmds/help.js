module.exports = {
  config: {
    name: "help",
    aliases: ["menu", "aide", "cmds"],
    version: "2.0",
    author: "Karli Kitoko",
    countDown: 5,
    role: 0,
    description: {
      fr: "Afficher le menu des commandes ou les détails d'une commande",
      en: "Show commands list or command details"
    },
    category: "infos",
    guide: {
      fr: "{pn} : afficher toutes les commandes\n{pn} <commande> : détails d'une commande\n{pn} <commande> -u : mode d'emploi",
      en: "{pn} : show all commands\n{pn} <command> : command info\n{pn} <command> -u : usage guide"
    }
  },

  onStart: async function ({ message, args, event, usersData, role }) {
    const { threadID, senderID } = event;
    const { commands, aliases } = global.GoatBot;
    const prefix = global.utils?.getPrefix
      ? global.utils.getPrefix(threadID)
      : (global.GoatBot.config?.prefix || "!");

    let userName = "Voyageur";
    try {
      userName = (await usersData.getName(senderID)) || "Voyageur";
    } catch (_) {}

    const getDesc = (cmd) => {
      const d = cmd.config.description || cmd.config.shortDescription;
      if (!d) return "Aucune description disponible.";
      if (typeof d === "string") return d;
      return d.fr || d.en || d.vi || Object.values(d)[0] || "Aucune description.";
    };

    const getGuide = (cmd, cmdName) => {
      const g = cmd.config.guide;
      if (!g) return `${prefix}${cmdName}`;
      let text = typeof g === "string" ? g : (g.fr || g.en || g.vi || Object.values(g)[0] || "");
      return text.replace(/\{pn\}/g, `${prefix}${cmdName}`).replace(/\{p\}/g, prefix);
    };

    // Affichage détaillé d'une commande : !help <cmd> ou !help <cmd> -u
    if (args[0] && isNaN(args[0])) {
      const query = args[0].toLowerCase();
      const cmd = commands.get(query) || commands.get(aliases.get(query));
      if (!cmd) {
        return message.reply(`❌ La commande « ${query} » est introuvable.\nUtilisez ${prefix}help pour voir la liste.`);
      }

      const cfg = cmd.config;
      const roleLabels = {
        0: "Tout le monde",
        1: "Admins du groupe",
        2: "Admins du bot (Maître)"
      };

      if (args[1] === "-u") {
        return message.reply(
          `📘 𝗠𝗢𝗗𝗘 𝗗'𝗘𝗠𝗣𝗟𝗢𝗜 — ${cfg.name.toUpperCase()}\n` +
          `━━━━━━━━━━━━━━━━━━━━\n` +
          `${getGuide(cmd, cfg.name)}`
        );
      }

      const aliasList = cfg.aliases && cfg.aliases.length > 0 ? cfg.aliases.join(", ") : "Aucun";
      return message.reply(
        `◈ 𝗔𝗡𝗔𝗟𝗬𝗦𝗘 : ${cfg.name.toUpperCase()} ◈\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `▸ 𝗖𝗮𝘁𝗲́𝗴𝗼𝗿𝗶𝗲 : ${cfg.category || "Autre"}\n` +
        `▸ 𝗗𝗲𝘀𝗰𝗿𝗶𝗽𝘁𝗶𝗼𝗻 : ${getDesc(cmd)}\n` +
        `▸ 𝗔𝗹𝗶𝗮𝘀 : ${aliasList}\n` +
        `▸ 𝗣𝗲𝗿𝗺𝗶𝘀𝘀𝗶𝗼𝗻 : ${roleLabels[cfg.role] || "Utilisateur"}\n` +
        `▸ 𝗖𝗼𝗼𝗹𝗱𝗼𝘄𝗻 : ${cfg.countDown || 0}s\n` +
        `▸ 𝗔𝘂𝘁𝗲𝘂𝗿 : ${cfg.author || "Inconnu"} (v${cfg.version || "1.0"})\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `📌 𝗨𝘁𝗶𝗹𝗶𝘀𝗮𝘁𝗶𝗼𝗻 :\n${getGuide(cmd, cfg.name)}`
      );
    }

    // Regroupement par catégorie selon le rôle de l'utilisateur
    const categories = {};
    let totalVisible = 0;

    for (const [name, cmd] of commands) {
      if ((cmd.config.role || 0) > role) continue;
      const cat = (cmd.config.category || "Divers").toUpperCase();
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(name);
      totalVisible++;
    }

    const sortedCats = Object.keys(categories).sort();
    let msg =
      `╔══════════════════════════╗\n` +
      `     ⚡ 𝗧𝗘𝗥𝗥𝗘 𝗣𝗥𝗢𝗠𝗜𝗦𝗘 ⚡\n` +
      `╚══════════════════════════╝\n` +
      `👤 𝗨𝘁𝗶𝗹𝗶𝘀𝗮𝘁𝗲𝘂𝗿 : ${userName}\n` +
      `🔑 𝗣𝗿𝗲́𝗳𝗶𝘅𝗲 : [ ${prefix} ]  •  🧩 𝗧𝗼𝘁𝗮𝗹 : ${totalVisible} cmds\n` +
      `──────────────────────────\n\n`;

    for (const cat of sortedCats) {
      const list = categories[cat].sort();
      msg += `◈ ${cat} (${list.length})\n`;
      // Affichage 3 commandes par ligne pour rester propre sur mobile
      for (let i = 0; i < list.length; i += 3) {
        const chunk = list.slice(i, i + 3).map(c => `${prefix}${c}`).join("  •  ");
        msg += `  ▸ ${chunk}\n`;
      }
      msg += `\n`;
    }

    msg +=
      `──────────────────────────\n` +
      `🔎 ${prefix}help <nom> : Détails\n` +
      `📘 ${prefix}help <nom> -u : Guide d'utilisation\n` +
      `👑 𝗠𝗮𝗶̂𝘁𝗿𝗲 : 𝗞𝗮𝗿𝗹𝗶 𝗞𝗶𝘁𝗼𝗸𝗼`;

    return message.reply(msg);
  }
};
