module.exports.config = {
  name: "help",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "PHÉNIX 🐦‍🔥",
  description: "Menu principal PHÉNIX",
  commandCategory: "SYSTEM",
  usages: "[commande]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const prefix = global.config.PREFIX || "!";

  const menu = `
╔══════════════════════════╗
      🐦‍🔥 𝐏𝐇𝐄́𝐍𝐈𝐗 𝐄𝐌𝐏𝐈𝐑𝐄
        ⚜️ 𝐇𝐄𝐋𝐏 𝐒𝐘𝐒𝐓𝐄𝐌
╚══════════════════════════╝

🔥 RENAÎTRE DES CENDRES 🔥
⚡ PUISSANCE • HONNEUR • LÉGENDE

━━━━━━━━━━━━━━━━━━━━
🩸 𝐀𝐃𝐌𝐈𝐍 & 𝐆𝐑𝐎𝐔𝐏𝐄
━━━━━━━━━━━━━━━━━━━━
acp • admin • adminonly
all • adduser • kick
ban • warn • join • leave
rules • pending • thread • tid
setname • setrole • setwelcome
setleave • setlang • setavt
badwords • grouptag • filteruser
autosetname • adboxonly
antichangeinfobox • ignoreonlyad
ignoreonlyadbox • setalias

━━━━━━━━━━━━━━━━━━━━
💎 𝐀𝐑𝐆𝐄𝐍𝐓 & 𝐑𝐀𝐍𝐆
━━━━━━━━━━━━━━━━━━━━
balance • daily • crime
casino • duel • roue
rank • rankup • profile
uid • user • count
customrankcard • setrankup

━━━━━━━━━━━━━━━━━━━━
🎮 𝐉𝐄𝐔𝐗 & 𝐅𝐔𝐍
━━━━━━━━━━━━━━━━━━━━
assassin • dhbc • quizz
guessnumber • emojimean
emojimix • pokemon • naruto
gay • moon • hubble

━━━━━━━━━━━━━━━━━━━━
🤖 𝐈𝐍𝐓𝐄𝐋𝐋𝐈𝐆𝐄𝐍𝐂𝐄 & 𝐎𝐔𝐓𝐈𝐋𝐒
━━━━━━━━━━━━━━━━━━━━
gpt • translate • weather
appstore • avatar • video
ytb • paste-c • notification
event • file • prefix
refresh • restart • update
loadconfig • unsend • sendnoti
getfbstate • shell • eval

━━━━━━━━━━━━━━━━━━━━
⚙️ 𝐃𝐈𝐕𝐄𝐑𝐒 & 𝐓𝐄𝐂𝐇𝐍𝐈𝐐𝐔𝐄
━━━━━━━━━━━━━━━━━━━━
backupdata • busy • callad
cmd • jsontomongodb
jsontosqlite • newcommand.eg

━━━━━━━━━━━━━━━━━━━━
🐦‍🔥 𝐏𝐇𝐄́𝐍𝐈𝐗 𝐈𝐍𝐅𝐎
━━━━━━━━━━━━━━━━━━━━
👑 PREFIX : ${prefix}
🔥 LANGUE : FRANÇAIS
⚜️ COMMANDES : ENVIRON 85

╔══════════════════════════╗
🔥 LE PHÉNIX NE MEURT JAMAIS
🐦‍🔥 IL RENAÎT DE SES CENDRES
╚══════════════════════════╝
  `;

  return api.sendMessage(menu, event.threadID, event.messageID);
};
