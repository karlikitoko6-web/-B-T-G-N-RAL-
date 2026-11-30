const { createCanvas, loadImage } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "slot",
    version: "2.0",
    author: "TERRE PROMISE",
    role: 0,
    category: "game",
    description: "Machine à sous TERRE PROMISE avec image",
    guide: "{pn} <mise>"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { senderID, threadID } = event;
    const bet = parseInt(args[0]);

    if (!bet || bet <= 0)
      return api.sendMessage("❌ Écris : !slot 100", threadID);

    const user = await usersData.get(senderID);
    if (user.money < bet)
      return api.sendMessage(`❌ Tu n'as que ${user.money}$`, threadID);

    const fruits = ["🍒", "🍋", "🍇", "🔔", "💎", "⭐"];
    const r1 = fruits[Math.floor(Math.random() * fruits.length)];
    const r2 = fruits[Math.floor(Math.random() * fruits.length)];
    const r3 = fruits[Math.floor(Math.random() * fruits.length)];

    const win = (r1 === r2 && r2 === r3);
    const gain = win ? bet * 3 : -bet;
    const newMoney = user.money + gain;
    await usersData.set(senderID, { money: newMoney });

    // ===== DESSIN DE L'IMAGE =====
    const canvas = createCanvas(800, 450);
    const ctx = canvas.getContext("2d");

    // Fond
    ctx.fillStyle = "#1a0033";
    ctx.fillRect(0, 0, 800, 450);

    // Bordure dorée
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 8;
    ctx.strokeRect(15, 15, 770, 420);

    // Titre
    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";
    ctx.fillText("✦ TERRE PROMISE ✦", 400, 70);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 28px Arial";
    ctx.fillText("🎰 SLOT 🎰", 400, 110);

    // 3 cases
    const boxes = [r1, r2, r3];
    boxes.forEach((f, i) => {
      const x = 150 + i * 170;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(x, 140, 130, 130);
      ctx.strokeStyle = "#FFD700";
      ctx.lineWidth = 4;
      ctx.strokeRect(x, 140, 130, 130);
      ctx.font = "80px Arial";
      ctx.fillText(f, x + 65, 230);
    });

    // Résultat
    ctx.textAlign = "center";
    if (win) {
      ctx.fillStyle = "#00FF00";
      ctx.font = "bold 38px Arial";
      ctx.fillText(`🎉 GAGNE ! +${bet * 3}$`, 400, 330);
    } else {
      ctx.fillStyle = "#FF4444";
      ctx.font = "bold 38px Arial";
      ctx.fillText(`💔 PERDU -${bet}$`, 400, 330);
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 26px Arial";
    ctx.fillText(`💰 Solde : ${newMoney}$  |  Mise : ${bet}$`, 400, 380);
    ctx.fillStyle = "#FFD700";
    ctx.font = "20px Arial";
    ctx.fillText("👑 Maître : Karli Kitoko", 400, 415);

    const imgPath = path.join(__dirname, "cache", `slot_${senderID}.png`);
    await fs.ensureDir(path.join(__dirname, "cache"));
    fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

    return api.sendMessage({
      body: win ? `🎉 GAGNE ! +${bet * 3}$` : `💔 PERDU -${bet}$`,
      attachment: fs.createReadStream(imgPath)
    }, threadID, () => fs.unlinkSync(imgPath));
  }
};
