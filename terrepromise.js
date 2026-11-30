const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "terrepromise",
    aliases: ["central", "tp", "menu"],
    version: "1.0",
    author: "Karli Kitoko",
    role: 0, // 0 = POUR TOUT LE MONDE
    category: "infos",
    description: "Menu central de TERRE PROMISE",
    guide: "{pn}"
  },
  onStart: async function ({ api, event }) {
    const canvas = createCanvas(800, 550);
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#1a0033";
    ctx.fillRect(0, 0, 800, 550);
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 8;
    ctx.strokeRect(15, 15, 770, 520);

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 42px Arial";
    ctx.fillText("🔮 TERRE PROMISE 🔮", 400, 70);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 22px Arial";
    ctx.fillText("LE BOT DE TOUT LE MONDE", 400, 100);

    ctx.textAlign = "left";
    ctx.font = "bold 24px Arial";
    ctx.fillStyle = "#00FFCC";
    ctx.fillText("🎮 JEUX :", 60, 160);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "22px Arial";
    ctx.fillText("!slot  !daily  !casino  !pokemon  !duel", 60, 190);

    ctx.fillStyle = "#00FFCC";
    ctx.font = "bold 24px Arial";
    ctx.fillText("💰 ARGENT :", 60, 240);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "22px Arial";
    ctx.fillText("!balance  !bank  !work", 60, 270);

    ctx.fillStyle = "#00FFCC";
    ctx.font = "bold 24px Arial";
    ctx.fillText("🏆 NIVEAU :", 60, 320);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "22px Arial";
    ctx.fillText("!rank  !rankup", 60, 350);

    ctx.fillStyle = "#00FFCC";
    ctx.font = "bold 24px Arial";
    ctx.fillText("😂 FUN :", 60, 400);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "22px Arial";
    ctx.fillText("!pp  !gay  !emojimix  !avatar", 60, 430);

    ctx.textAlign = "center";
    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 20px Arial";
    ctx.fillText("👑 Maître : Karli Kitoko  |  Tape !help pour tout voir", 400, 490);

    const imgPath = path.join(__dirname, "cache", `tp_${event.senderID}.png`);
    await fs.ensureDir(path.join(__dirname, "cache"));
    fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

    return api.sendMessage({
      body: "🔮 Bienvenue dans TERRE PROMISE, le bot de tout le monde !\nTape !slot 100 pour jouer.",
      attachment: fs.createReadStream(imgPath)
    }, event.threadID, () => fs.unlinkSync(imgPath));
  }
};
