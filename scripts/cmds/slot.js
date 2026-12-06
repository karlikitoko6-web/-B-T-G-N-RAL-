const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "slot",
    version: "2.0",
    author: "Karli Kitoko",
    role: 0,
    category: "game",
    description: "Machine à sous PHÉNIX",
    guide: "{pn} [mise]"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { senderID, threadID } = event;
    const user = await usersData.get(senderID);
    const balance = Number(user.money || 0);
    const bet = Math.floor(Number(args[0]) || 100);

    if (bet < 50)
      return api.sendMessage("❌ Mise minimum : 50 pièces.", threadID);

    if (bet > balance)
      return api.sendMessage("❌ Tu n'as pas assez d'argent !", threadID);

    const symbols = [
      { icon: "🍒", name: "Cerise", weight: 28 },
      { icon: "🍋", name: "Citron", weight: 24 },
      { icon: "🍀", name: "Trèfle", weight: 18 },
      { icon: "⭐", name: "Étoile", weight: 14 },
      { icon: "💎", name: "Diamant", weight: 10 },
      { icon: "7️⃣", name: "Sept", weight: 6 }
    ];

    function pickSymbol() {
      let roll = Math.random() * 100;
      for (const s of symbols) {
        roll -= s.weight;
        if (roll < 0) return s;
      }
      return symbols[0];
    }

    const reels = [pickSymbol(), pickSymbol(), pickSymbol()];
    let multiplier = 0;
    let message = "😢 Pas de combinaison. Réessaie !";

    if (reels.every(s => s.name === "Sept")) {
      multiplier = 10;
      message = "👑 JACKPOT PHÉNIX !";
    } else if (reels.every(s => s.name === "Diamant")) {
      multiplier = 8;
      message = "💎 TRIPLE DIAMANT !";
    } else if (
      reels[0].name === reels[1].name &&
      reels[1].name === reels[2].name
    ) {
      multiplier = 5;
      message = "🔥 TRIPLE GAGNANT !";
    } else if (
      reels[0].name === reels[1].name ||
      reels[1].name === reels[2].name ||
      reels[0].name === reels[2].name
    ) {
      multiplier = 2;
      message = "✨ PAIRE GAGNANTE !";
    }

    const gain = bet * multiplier;
    const newBalance = balance - bet + gain;

    await usersData.set(senderID, {
      money: newBalance,
      data: { ...(user.data || {}) }
    });

    const canvas = createCanvas(1000, 650);
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 1000, 650);
    bg.addColorStop(0, "#10002b");
    bg.addColorStop(0.5, "#3c096c");
    bg.addColorStop(1, "#240046");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1000, 650);

    for (let i = 0; i < 90; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * 1000, Math.random() * 650, 2, 0, Math.PI * 2);
      ctx.fillStyle = "#fff1a8";
      ctx.fill();
    }

    ctx.strokeStyle = "#ffbe0b";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(45, 35, 910, 580, 38);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#fff1a8";
    ctx.font = "bold 62px Arial";
    ctx.fillText("PHÉNIX SLOT", 500, 120);

    ctx.fillStyle = "#ffffff";
    ctx.font = "26px Arial";
    ctx.fillText("MACHINE À SOUS", 500, 165);

    const machine = ctx.createLinearGradient(0, 195, 0, 480);
    machine.addColorStop(0, "#ffd166");
    machine.addColorStop(0.5, "#9d4edd");
    machine.addColorStop(1, "#3c096c");

    ctx.fillStyle = machine;
    ctx.beginPath();
    ctx.roundRect(115, 195, 770, 285, 35);
    ctx.fill();

    ctx.fillStyle = "#17002e";
    ctx.beginPath();
    ctx.roundRect(155, 230, 690, 210, 25);
    ctx.fill();

    const centers = [270, 500, 730];

    reels.forEach((symbol, index) => {
      const x = centers[index];

      ctx.fillStyle = "#fff1c1";
      ctx.beginPath();
      ctx.roundRect(x - 95, 250, 190, 170, 22);
      ctx.fill();

      ctx.strokeStyle = "#ffbe0b";
      ctx.lineWidth = 7;
      ctx.stroke();

      ctx.font = "100px Arial";
      ctx.fillStyle = "#24113a";
      ctx.fillText(symbol.icon, x, 365);
    });

    ctx.fillStyle = "#fff1a8";
    ctx.font = "bold 30px Arial";
    ctx.fillText(message, 500, 535);

    ctx.fillStyle = "#ffffff";
    ctx.font = "25px Arial";
    ctx.fillText(`MISE : ${bet}  •  GAIN : ${gain}`, 500, 575);

    const cacheDir = path.join(__dirname, "cache");
    await fs.ensureDir(cacheDir);

    const imagePath = path.join(
      cacheDir,
      `slot_${senderID}_${Date.now()}.png`
    );

    await fs.writeFile(imagePath, canvas.toBuffer("image/png"));

    return api.sendMessage({
      body:
        `🎰 PHÉNIX SLOT 🐦‍🔥\n\n` +
        `${reels.map(s => s.icon).join(" | ")}\n` +
        `${message}\n\n` +
        `💰 Mise : ${bet}\n` +
        `🎁 Gain : ${gain}\n` +
        `🪙 Nouveau solde : ${newBalance}`,
      attachment: fs.createReadStream(imagePath)
    }, threadID, () => {
      fs.unlink(imagePath).catch(() => {});
    });
  }
};
