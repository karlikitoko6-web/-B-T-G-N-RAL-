const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "casino",
    version: "2.0",
    author: "Karli Kitoko",
    role: 0,
    category: "game",
    description: "Casino PHÉNIX 🐦‍🔥",
    guide: "{pn} [mise]"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { senderID, threadID } = event;

    const user = await usersData.get(senderID);
    const balance = Number(user.money || 0);
    const bet = Math.floor(Number(args[0]) || 100);

    if (bet < 50) {
      return api.sendMessage("❌ La mise minimum est de 50 pièces.", threadID);
    }

    if (bet > balance) {
      return api.sendMessage("❌ Tu n'as pas assez d'argent !", threadID);
    }

    const symbols = ["🍒", "🍋", "💎", "🍀", "⭐", "7️⃣"];
    const slot = [
      symbols[Math.floor(Math.random() * symbols.length)],
      symbols[Math.floor(Math.random() * symbols.length)],
      symbols[Math.floor(Math.random() * symbols.length)]
    ];

    let gain = 0;
    let result = "😢 Perdu ! Réessaie.";

    if (slot[0] === slot[1] && slot[1] === slot[2]) {
      gain = bet * 5;
      result = "🎉 JACKPOT ! Tu as gagné 5 fois ta mise !";
    } else if (
      slot[0] === slot[1] ||
      slot[1] === slot[2] ||
      slot[0] === slot[2]
    ) {
      gain = bet * 2;
      result = "🔥 Bravo ! Tu as gagné 2 fois ta mise !";
    }

    const newBalance = balance - bet + gain;

    await usersData.set(senderID, {
      money: newBalance,
      data: user.data || {}
    });

    const canvas = createCanvas(900, 500);
    const ctx = canvas.getContext("2d");

    const gradient = ctx.createLinearGradient(0, 0, 900, 500);
    gradient.addColorStop(0, "#17002e");
    gradient.addColorStop(1, "#4b0082");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 500);

    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 55px Arial";
    ctx.textAlign = "center";
    ctx.fillText("🐦‍🔥 PHÉNIX CASINO", 450, 90);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(120, 140, 660, 180);

    ctx.fillStyle = "#220044";
    ctx.font = "bold 100px Arial";
    ctx.fillText(slot.join("   "), 450, 265);

    ctx.fillStyle = "#ffd700";
    ctx.font = "bold 35px Arial";
    ctx.fillText(result, 450, 385);

    ctx.fillStyle = "#ffffff";
    ctx.font = "28px Arial";
    ctx.fillText("Mise : " + bet + " pièces", 450, 440);

    const cache = path.join(__dirname, "cache");
    await fs.ensureDir(cache);

    const imgPath = path.join(cache, `casino_${senderID}_${Date.now()}.png`);
    await fs.writeFile(imgPath, canvas.toBuffer("image/png"));

    return api.sendMessage({
      body:
        `🎰 CASINO PHÉNIX 🐦‍🔥\n\n` +
        `${result}\n` +
        `💰 Mise : ${bet}\n` +
        `💵 Gain : ${gain}\n` +
        `🪙 Nouveau solde : ${newBalance}`,
      attachment: fs.createReadStream(imgPath)
    }, threadID, () => {
      fs.unlink(imgPath).catch(() => {});
    });
  }
};
