module.exports = {
  config: {
    name: "help",
    version: "3.1",
    author: "Karli Kitoko 🐦‍🔥",
    role: 0,
    category: "system",
    description: "Menu légendaire PHÉNIX",
    guide: "{pn}"
  },

  onStart: async function ({ message }) {

    const menu = `
╔════════════════════════════╗
       🐦‍🔥 𝐏𝐇É𝐍𝐈𝐗 𝐄𝐌𝐏𝐈𝐑𝐄
          ⚜️ 𝐇𝐄𝐋𝐏 𝐂𝐎𝐑𝐄
╚════════════════════════════╝

🔥 RENAÎTRE DES CENDRES 🔥
⚡ PUISSANCE • HONNEUR • LÉGENDE

━━━━━━━━━━━━━━━━━━━━
🩸 𝐀𝐃𝐌𝐈𝐍 & 𝐆𝐑𝐎𝐔𝐏𝐄
━━━━━━━━━━━━━━━━━━━━
acp • adboxonly • adduser
admin • adminonly • all
antichangeinfobox • autosetname
grouptag • ignoreonlyad
join • kick • leave • pending
rules • setalias • setavt
setlang • setleave • setname
setrole • setwelcome • thread
tid • warn • ban • filteruser
badwords • antispam • antilink

━━━━━━━━━━━━━━━━━━━━
💎 𝐀𝐑𝐆𝐄𝐍𝐓 & 𝐑𝐀𝐍𝐆
━━━━━━━━━━━━━━━━━━━━
balance • bank • crime • daily
duel • casino • slot
customrankcard • rank • profile
user • uid • count

━━━━━━━━━━━━━━━━━━━━
🎮 𝐏𝐇É𝐍𝐈𝐗 𝐀𝐑𝐄𝐍𝐀
━━━━━━━━━━━━━━━━━━━━
assassin • dhbc • emojimean
emojimix • gay • guessnumber
pokemon • quizz • cupidon

━━━━━━━━━━━━━━━━━━━━
🤖 𝐈𝐍𝐓𝐄𝐋𝐋𝐈𝐆𝐄𝐍𝐂𝐄
━━━━━━━━━━━━━━━━━━━━
gpt • phenixchat • appstore
avatar • event • file
translate • unsend • update
video • weather • ytb

━━━━━━━━━━━━━━━━━━━━
⚙️ 𝐓𝐄𝐂𝐇𝐍𝐈𝐐𝐔𝐄
━━━━━━━━━━━━━━━━━━━━
backupdata • busy • callad
cmd • restart • notification

━━━━━━━━━━━━━━━━━━━━
🐦‍🔥 𝐏𝐇É𝐍𝐈𝐗 𝐈𝐍𝐅𝐎
━━━━━━━━━━━━━━━━━━━━
👑 OWNER : KARLI KITOKO
🔥 PREFIX : !
⚜️ LANGUAGE : FRANÇAIS
💀 STATUS : LEGENDARY

╔════════════════════════════╗
   🔥 LE PHÉNIX NE MEURT JAMAIS
   🐦‍🔥 IL RENAÎT DE SES CENDRES
╚════════════════════════════╝

       ⚡ POWERED BY PHÉNIX ⚡
`;

    return message.reply(menu);
  }
};
