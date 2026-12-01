// slot.js - TERRE PROMISE SLOT - VERSION PRO
// Dessin pro : dégradé, lumières, or, ombres

const fs = require("fs");
const path = require("path");
let Canvas;
try { Canvas = require("@napi-rs/canvas"); }
catch { Canvas = require("canvas"); }

module.exports = {
  config: {
    name: "slot",
    version: "3.0",
    author: "TERRE PROMISE",
    countDown: 5,
    role: 0,
    shortDescription: "Slot PRO en image",
    longDescription: "Ex: !slot 300",
    category: "casino",
    guide: "{pn} <mise>"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const senderID = event.senderID;
    let userData = await usersData.get(senderID);
    let money = userData.money || 0;

    let texte = (event.body || "").replace(/!slot/i, "").trim().toLowerCase();
    if (!texte && args[0]) texte = String(args[0]).toLowerCase();
    if (!texte) texte = "100";
    texte = texte.replace(/uc/g, "").replace(/\$/g, "").replace(/,/g, "").replace(/ /g, "");

    let mise = 0;
    if (texte.endsWith("k")) mise = parseInt(texte.replace("k", "")) * 1000;
    else if (texte.endsWith("m")) mise = parseInt(texte.replace("m", "")) * 1000000;
    else mise = parseInt(texte);

    if (isNaN(mise) || mise < 50)
      return api.sendMessage("❌ Mise minimum 50.\nEx : !slot 300", event.threadID, event.messageID);
    if (money < mise)
      return api.sendMessage(`❌ Pas assez !\n💰 Solde : ${money}$\nTape !daily`, event.threadID, event.messageID);

    const symboles = ["🍒", "🍋", "🍇", "💎", "⭐", "🔔", "🍊"];
    const tirer = () => symboles[Math.floor(Math.random() * symboles.length)];
    let grille = [[tirer(), tirer(), tirer()], [tirer(), tirer(), tirer()], [tirer(), tirer(), tirer()]];
    let ligne = grille[1];

    let gain = 0, gagne = false;
    if (ligne[0] === ligne[1] && ligne[1] === ligne[2]) {
      gagne = true;
      if (ligne[0] === "💎") gain = mise * 10;
      else if (ligne[0] === "⭐") gain = mise * 7;
      else if (ligne[0] === "🔔") gain = mise * 5;
      else gain = Math.floor(mise * 2.4);
      money += gain;
    } else { money -= mise; gain = -mise; }
    await usersData.set(senderID, { money });

    // ===== DESSIN PRO =====
    const W = 900, H = 1050;
    const canvas = Canvas.createCanvas(W, H);
    const ctx = canvas.getContext("2d");

    // Fond dégradé rouge profond -> noir
    let grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#7a1111");
    grad.addColorStop(0.5, "#3d0808");
    grad.addColorStop(1, "#1a0202");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

    // Cadre or double
    ctx.strokeStyle = "#FFD700"; ctx.lineWidth = 14;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.strokeStyle = "#FFF3A3"; ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // Lumières autour
    for (let x = 50; x < W - 30; x += 55) {
      for (let y of [45, H - 45]) {
        ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#FFE95A"; ctx.shadowColor = "#FFD700"; ctx.shadowBlur = 18; ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    // Titre PRO
    ctx.textAlign = "center"; ctx.shadowColor = "#000"; ctx.shadowBlur = 10;
    ctx.fillStyle = "#FFD700"; ctx.font = "bold 62px Arial";
    ctx.fillText("TERRE PROMISE", W / 2, 125);
    ctx.font = "bold 48px Arial"; ctx.fillStyle = "#FFFFFF";
    ctx.fillText("SLOT", W / 2, 180);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#FFC107"; ctx.font = "20px Arial";
    ctx.fillText("★  LUCKY SEVEN DELUXE  ★", W / 2, 215);

    // Jackpot
    ctx.fillStyle = "#000"; ctx.fillRect(210, 235, 480, 52);
    ctx.strokeStyle = "#FFD700"; ctx.lineWidth = 2; ctx.strokeRect(210, 235, 480, 52);
    ctx.fillStyle = "#FFD700"; ctx.font = "bold 28px Arial";
    ctx.fillText(`JACKPOT  •  ${money + 50000}$`, W / 2, 270);

    // Grille PRO
    const gx = 105, gy = 310, cw = 225, ch = 165;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        let x = gx + j * cw, y = gy + i * ch;
        // Case avec dégradé blanc
        let g2 = ctx.createLinearGradient(x, y, x, y + ch);
        g2.addColorStop(0, i === 1 ? "#FFFBEA" : "#F5F5F5");
        g2.addColorStop(1, "#D9D9D9");
        ctx.fillStyle = g2; ctx.fillRect(x, y, cw - 12, ch - 12);
        ctx.strokeStyle = i === 1 ? "#FFD700" : "#999"; ctx.lineWidth = i === 1 ? 5 : 2;
        ctx.strokeRect(x, y, cw - 12, ch - 12);
        ctx.font = "92px Arial";
        ctx.fillText(grille[i][j], x + (cw - 12) / 2, y + 118);
      }
    }

    // Ligne gagnante
    if (gagne) {
      ctx.strokeStyle = "#FFD700"; ctx.lineWidth = 9; ctx.shadowColor = "#FFD700"; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.moveTo(gx, gy + ch + 82); ctx.lineTo(gx + 3 * cw, gy + ch + 82); ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Bandeau GAGNÉ / PERDU
    ctx.fillStyle = gagne ? "#FFD700" : "#2A2A2A";
    ctx.fillRect(125, 830, 650, 68);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.strokeRect(125, 830, 650, 68);
    ctx.fillStyle = gagne ? "#000" : "#fff";
    ctx.font = "bold 38px Arial";
    ctx.fillText(gagne ? `GAGNÉ !   +${gain}$` : `PERDU   ${gain}$`, W / 2, 875);

    // Bas MISE / GAIN / SOLDE
    ctx.fillStyle = "#0A0A0A"; ctx.fillRect(105, 918, 690, 78);
    ctx.textAlign = "left"; ctx.fillStyle = "#AAAAAA"; ctx.font = "20px Arial";
    ctx.fillText("MISE", 130, 945); ctx.fillText("GAIN", 360, 945); ctx.fillText("SOLDE", 590, 945);
    ctx.font = "bold 28px Arial";
    ctx.fillStyle = "#FFFFFF"; ctx.fillText(`${mise}$`, 130, 978);
    ctx.fillStyle = gain >= 0 ? "#00E676" : "#FF5252"; ctx.fillText(`${gain}$`, 360, 978);
    ctx.fillStyle = "#FFD700"; ctx.fillText(`${money}$`, 590, 978);

    ctx.textAlign = "center"; ctx.fillStyle = "#FFD700"; ctx.font = "18px Arial";
    ctx.fillText("Maître : Karli Kitoko", W / 2, 1025);

    const imgPath = path.join(__dirname, "slot_pro.png");
    fs.writeFileSync(imgPath, await canvas.encode("png"));
    return api.sendMessage({ body: "", attachment: fs.createReadStream(imgPath) },
      event.threadID, () => fs.unlinkSync(imgPath), event.messageID);
  }
};
