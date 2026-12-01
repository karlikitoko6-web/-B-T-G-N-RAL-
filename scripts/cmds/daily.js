const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "daily",
    version: "2.0",
    author: "Karli Kitoko",
    role: 0,
    category: "game",
    description: "Daily TERRE PROMISE",
    guide: "{pn}"
  },
  onStart: async function ({ api, event, usersData }) {
    const { senderID, threadID } = event;
    const user = await usersData.get(senderID);

    const now = Date.now();
    const last = user.data?.lastDaily || 0;
    const cooldown = 24 * 60 * 60 * 1000; // 24h

    if (now - last < cooldown) {
      const rest = cooldown - (now - last);
      const h = Math.floor(rest / 3600000);
      const m = Math.floor((rest % 3600000) / 60000);
      return api.sendMessage(`⏳ Tu as déjà pris ton daily ! Reviens dans ${h}h ${m}m`, threadID);
    }

    const reward = Math.floor(Math.random() * 500) + 500; // 500 à 1000$
    const newMoney = (user.money || 0) + reward;
    await usersData.set(senderID, { money: newMoney, data: { ...user.data, lastDaily: now } });

    // IMAGE
    const canvas = createCanvas(800, 450);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#1a0033";
    ctx.fillRect(0, 0, 800, 450);
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 8;
    ctx.strokeRect(15, 15, 770, 420);

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 42px Arial";
    ctx.fillText("🔮 TERRE PROMISE 🔮", 400, 80);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px Arial";
    ctx.fillText("🎁 DAILY BONUS 🎁", 400, 130);
    ctx.font = "90px Arial";
    ctx.fillText("💰💰💰", 400, 250);
    ctx.fillStyle = "#00FF00";
    ctx.font = "bold 38px Arial";
    ctx.fillText(`+${reward}$`, 400, 320);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 26px Arial";
    ctx.fillText(`💰 Solde : ${newMoney}$`, 400, 370);
    ctx.fillStyle = "#FFD700";
    ctx.font = "20px Arial";
    ctx.fillText("👑 Maître : Karli Kitoko", 400, 410);

    const imgPath = path.join(__dirname, "cache", `daily_${senderID}.png`);
    await fs.ensureDir(path.join(__dirname, "cache"));
    fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

    return api.sendMessage({
      body: `🎉 DAILY ! Tu as reçu +${reward}$\n💰 Solde : ${newMoney}$`,
      attachment: fs.createReadStream(imgPath)
    }, threadID, () => fs.unlinkSync(imgPath));
  }
};
