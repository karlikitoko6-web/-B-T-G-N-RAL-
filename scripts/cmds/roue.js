const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

const cacheDir = path.join(__dirname, "cache");
if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

const SECTORS = [
  { label: "x0", mult: 0, color: "#475569" },
  { label: "x1.5", mult: 1.5, color: "#2563eb" },
  { label: "x0.5", mult: 0.5, color: "#ea580c" },
  { label: "x2", mult: 2, color: "#16a34a" },
  { label: "x0", mult: 0, color: "#dc2626" },
  { label: "x3", mult: 3, color: "#9333ea" },
  { label: "x1", mult: 1, color: "#0891b2" },
  { label: "x5", mult: 5, color: "#eab308" }
];

module.exports = {
  config: {
    name: "roue",
    aliases: ["wheel"],
    version: "1.0",
    author: "KARLI",
    countDown: 10,
    role: 0,
    description: { en: "Tourne la roue de la fortune" },
    category: "game",
    guide: { en: "{pn} <mise>" }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const bet = parseInt(args[0]);
    if (isNaN(bet) || bet < 20) return message.reply("❌ Mise min: 20$. Ex: roue 100");

    const user = await usersData.get(event.senderID);
    const bal = user?.money || 0;
    if (bal < bet) return message.reply(`❌ Solde insuffisant (${bal}$).`);

    const winIndex = Math.floor(Math.random() * SECTORS.length);
    const sector = SECTORS[winIndex];
    const gain = Math.floor(bet * sector.mult);
    const newBal = bal - bet + gain;
    await usersData.set(event.senderID, { money: newBal });

    const canvas = createCanvas(500, 540);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#09090b";
    ctx.fillRect(0, 0, 500, 540);

    const cx = 250, cy = 260, r = 200;
    const step = (Math.PI * 2) / SECTORS.length;
    const rotOffset = -Math.PI / 2 - (winIndex + 0.5) * step;

    SECTORS.forEach((s, i) => {
      const start = rotOffset + i * step;
      const end = start + step;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + step / 2);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(s.label, r - 25, 8);
      ctx.restore();
    });

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(235, 30); ctx.lineTo(265, 30); ctx.lineTo(250, 65);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`Résultat : ${sector.label} (${gain}$)`, 250, 510);

    const file = path.join(cacheDir, `roue_${Date.now()}.png`);
    fs.writeFileSync(file, canvas.toBuffer("image/png"));

    message.reply({
      body: `🎡 La roue s'arrête sur **${sector.label}** !\n💵 Gain : ${gain}$ | Solde : ${newBal}$`,
      attachment: fs.createReadStream(file)
    }, () => { try { fs.unlinkSync(file); } catch {} });
  }
};
