module.exports = {
  config: {
    name: "help",
    aliases: ["menu", "aide", "nova"],
    version: "8.0",
    author: "TERRE PROMISE",
    countDown: 5,
    role: 0,
    shortDescription: "Menu NOVA CORE auto",
    longDescription: "Affiche les vraies commandes installées, style NOVA CORE",
    category: "info",
    guide: "{pn}help\n{pn}help <commande>"
  },

  onStart: async function ({ message, args, prefix }) {
    const { getStreamFromURL } = global.utils;
    const commands = global.GoatBot.commands;
    const command = commands.get(args[0]?.toLowerCase());

    // ── !help <commande> → détail d'une commande ──
    if (command) {
      const c = command.config;
      return message.reply(
`╭━━━〔 🌌💜 𝐍𝐎𝐕𝐀 𝐂𝐎𝐑𝐄 💜🌌 〕━━━╮
┃ ✨ ᴅᴇ́ᴛᴀɪʟ ᴅᴇ ʟᴀ ᴄᴏᴍᴍᴀɴᴅᴇ
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯

💎 𝐍𝐨𝐦 : ${c.name}
📂 𝐂𝐚𝐭𝐞́𝐠𝐨𝐫𝐢𝐞 : ${c.category}
📝 𝐃𝐞𝐬𝐜𝐫𝐢𝐩𝐭𝐢𝐨𝐧 : ${c.longDescription || c.shortDescription || "Pas de description"}
👤 𝐀𝐮𝐭𝐞𝐮𝐫 : ${c.author}
⏱️ 𝐂𝐨𝐨𝐥𝐝𝐨𝐰𝐧 : ${c.countDown || 0}s
🎯 𝐔𝐬𝐚𝐠𝐞 : ${prefix}${c.name} ${(c.guide || "").replace("{pn}", prefix)}

💜🌠 𝐍𝐎𝐕𝐀 • 𝐁𝐄𝐘𝐎𝐍𝐃 𝐓𝐇𝐄 𝐒𝐓𝐀𝐑𝐒 🌠💜`
      );
    }

    // ── !help → menu auto avec les vraies commandes ──
    const byCat = {};
    for (const [name, cmd] of commands) {
      if (name !== cmd.config.name) continue; // évite les doublons alias
      const cat = (cmd.config.category || "autre").toLowerCase();
      if (!byCat[cat]) byCat[cat] = [];
      byCat[cat].push(cmd.config.name);
    }

    const emojis = {
      economie: "💎", admin: "🛡️", info: "📡", fun: "✨",
      jeux: "🎮", casino: "🎰", ai: "🤖", groupe: "👥",
      media: "🎬", outils: "🔧", systeme: "🤖", user: "🌟",
      autre: "📦", general: "📡", moderation: "🛡️"
    };

    let total = 0;
    let body = "";
    const cats = Object.keys(byCat).sort();

    for (const cat of cats) {
      const list = byCat[cat].sort();
      total += list.length;
      const title = cat.toUpperCase();
      const emoji = emojis[cat] || "📦";
      body += `\n${emoji} ${title} · ${list.length}\n`;

      // 3 par ligne, style ✦
      for (let i = 0; i < list.length; i += 3) {
        const chunk = list.slice(i, i + 3);
        const line = chunk.map(n => `✦ ${n}`).join("     ");
        body += `   ${line}\n`;
      }
      body += `\n`;
    }

    const txt = `╭━━━〔 🌌💜 𝐍𝐎𝐕𝐀 𝐂𝐎𝐑𝐄 💜🌌 〕━━━╮
┃ ✨ ᴄᴇɴᴛʀᴇ ᴅᴇ ᴄᴏᴍᴍᴀɴᴅᴇꜱ • ᴇ́ᴅɪᴛɪᴏɴ ᴀꜱᴛʀᴀʟᴇ
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯

🌈👋 ꜱᴀʟᴜᴛ, ʙɪᴇɴᴠᴇɴᴜᴇ ꜱᴜʀ ɴᴏᴠᴀ !
🚀 ᴇxᴘʟᴏʀᴇ ᴛᴇꜱ ᴏᴜᴛɪʟꜱ, ᴛᴇꜱ ᴊᴇᴜx ᴇᴛ ᴛᴇꜱ ᴀᴠᴇɴᴛᴜʀᴇꜱ.
📚 💎 ${total} ᴄᴏᴍᴍᴀɴᴅᴇꜱ ᴅɪꜱᴘᴏɴɪʙʟᴇꜱ.

━━━━━━━━━━━━━━━━━━━━
${body}━━━━━━━━━━━━━━━━━━━━

🧭✨ 𝐓𝐎𝐍 𝐆𝐔𝐈𝐃𝐄 𝐑𝐀𝐏𝐈𝐃𝐄
   🔎 !ʜᴇʟᴘ <ᴄᴏᴍᴍᴀɴᴅᴇ>
   💡 ᴇxᴇᴍᴘʟᴇ : !ʜᴇʟᴘ ᴡᴏʀᴋ
   🎯 ᴘʀᴇ́ꜰɪxᴇ ᴀᴄᴛᴜᴇʟ : ${prefix}

━━━━━━━━━━━━━━━━━━━━

💜🌠 𝐍𝐎𝐕𝐀 • 𝐁𝐄𝐘𝐎𝐍𝐃 𝐓𝐇𝐄 𝐒𝐓𝐀𝐑𝐒 🌠💜`;

    return message.reply({
      body: txt,
      attachment: await getStreamFromURL("https://i.imgur.com/2qWvQ2P.jpeg")
    });
  }
};
