const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "tresor",
    version: "2.0",
    author: "Karli Kitoko",
    role: 0,
    category: "game",
    description: "Chasse au trésor PHÉNIX",
    guide: "{pn}"
  },

  onStart: async function ({ api, event, usersData }) {
    const { senderID, threadID } = event;
    const user = await usersData.get(senderID);
    const data = user.data || {};

    const treasures = [
      { name: "Petit coffre", emoji: "🪙", reward: 100, rarity: "Commun" },
      { name: "Coffre doré", emoji: "💰", reward: 300, rarity: "Rare" },
      { name: "Diamant royal", emoji: "💎", reward: 500, rarity: "Épique" },
      { name: "Trésor légendaire", emoji: "👑", reward: 1000, rarity: "Légendaire" },
      { name: "Coffre vide", emoji: "📦", reward: 0, rarity: "Malchance" }
    ];

    const roll = Math.random();
    let treasure;

    if (roll < 0.05) treasure = treasures[3];
    else if (roll < 0.20) treasure = treasures[2];
    else if (roll < 0.45) treasure = treasures[1];
    else if (roll < 0.85) treasure = treasures[0];
    else treasure = treasures[4];

    const newBalance = Number(user.money || 0) + treasure.reward;
    const wins = Number(data.tresorWins || 0) + (treasure.reward > 0 ? 1 : 0);

    await usersData.set(senderID, {
      money: newBalance,
      data: {
        ...data,
        tresorWins: wins
      }
    });

    const canvas = createCanvas(900, 600);
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 900, 600);
    bg.addColorStop(0, "#071d33");
    bg.addColorStop(0.5, "#14532d");
    bg.addColorStop(1, "#713f12");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 600);

    // Décor de l'île mystérieuse
    for (let i = 0; i < 100; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * 900,
        Math.random() * 600,
        Math.random() * 3 + 1,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.fill();
    }

    // Cadre
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(25, 25, 850, 550, 30);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 55px Arial";
    ctx.fillText("🐦‍🔥 PHÉNIX TREASURE", 450, 105);

    ctx.fillStyle = "#ffffff";
    ctx.font = "28px Arial";
    ctx.fillText("L'ÎLE AUX TRÉSORS MYSTÉRIEUX", 450, 155);

    // Coffre illustré
    ctx.fillStyle = "#7f4f24";
    ctx.beginPath();
    ctx.roundRect(275, 245, 350, 180, 25);
    ctx.fill();

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.fillStyle = "#d4a373";
    ctx.fillRect(275, 245, 350, 65);

    ctx.fillStyle = "#ffd700";
    ctx.fillRect(425, 305, 50, 120);

    ctx.font = "130px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(treasure.emoji, 450, 390);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 38px Arial";
    ctx.fillText(treasure.name, 450, 490);

    ctx.fillStyle = "#ffffff";
    ctx.font = "28px Arial";
    ctx.fillText("Rareté : " + treasure.rarity, 450, 530);

    const folder = path.join(__dirname, "cache");
    await fs.ensureDir(folder);

    const imagePath = path.join(
      folder,
      `tresor_${senderID}_${Date.now()}.png`
    );

    await fs.writeFile(imagePath, canvas.toBuffer("image/png"));

    return api.sendMessage({
      body:
        `🏴‍☠️ CHASSE AU TRÉSOR PHÉNIX 🐦‍🔥\n\n` +
        `${treasure.emoji} Résultat : ${treasure.name}\n` +
        `⭐ Rareté : ${treasure.rarity}\n` +
        `💰 Pièces gagnées : ${treasure.reward}\n` +
        `🏆 Trésors trouvés : ${wins}\n` +
        `🪙 Ton nouveau solde : ${newBalance}\n\n` +
        `🔎 Tape !tresor pour chercher encore !`,
      attachment: fs.createReadStream(imagePath)
    }, threadID, () => {
      fs.unlink(imagePath).catch(() => {});
    });
  }
};
