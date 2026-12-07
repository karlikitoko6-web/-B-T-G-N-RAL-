const { createCanvas, loadImage } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "balance",
    aliases: ["solde", "fortune"],
    version: "1.0.0",
    author: "PHÉNIX 🐦‍🔥",
    countDown: 5,
    role: 0,
    shortDescription: "Voir la fortune d'un membre",
    category: "ECONOMIE",
    guide: "{pn} ou {pn} @tag"
  },

  onStart: async function ({ api, event, usersData }) {
    const targetID = Object.keys(event.mentions || {})[0] || event.senderID;

    try {
      const user = await usersData.get(targetID);
      const name = await usersData.getName(targetID);
      const money = Number(user.money || 0);
      const bank = Number(user.data?.bankBalance || 0);
      const total = money + bank;

      let rank = "";
      let joke = "";

      if (total < 1000) {
        rank = "PAUVRE 😂";
        joke = "Même les fourmis ont plus de fortune !";
      } else if (total < 10000) {
        rank = "PETIT ÉPARGNANT 🪙";
        joke = "Continue, le milliard t'attend !";
      } else if (total < 100000) {
        rank = "RICHE 💰";
        joke = "Attention, les jaloux arrivent !";
      } else if (total < 1000000) {
        rank = "MILLIONNAIRE 💎";
        joke = "On peut déjà t'appeler patron !";
      } else if (total < 10000000) {
        rank = "MULTIMILLIONNAIRE 👑";
        joke = "Tu achètes le groupe bientôt ? 😂";
      } else {
        rank = "MILLIARDAIRE 🐦‍🔥";
        joke = "PHÉNIX doit te demander un crédit !";
      }

      const width = 900;
      const height = 650;
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext("2d");

      const bg = ctx.createLinearGradient(0, 0, 900, 650);
      bg.addColorStop(0, "#10051f");
      bg.addColorStop(0.5, "#40104f");
      bg.addColorStop(1, "#080b19");

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "#f8cf65";
      ctx.lineWidth = 5;
      ctx.strokeRect(18, 18, 864, 614);

      // Titre
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffd76b";
      ctx.font = "bold 43px Arial";
      ctx.fillText("🐦‍🔥 PHÉNIX BALANCE", 450, 75);

      // Photo de profil
      try {
        const avatarURL = await usersData.getAvatarUrl(targetID);
        const avatar = await loadImage(avatarURL);

        ctx.save();
        ctx.beginPath();
        ctx.arc(450, 175, 75, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avatar, 375, 100, 150, 150);
        ctx.restore();

        ctx.strokeStyle = "#ffd76b";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(450, 175, 77, 0, Math.PI * 2);
        ctx.stroke();
      } catch (e) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 70px Arial";
        ctx.fillText("👤", 450, 195);
      }

      // Nom
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 30px Arial";
      ctx.fillText(name || "Membre PHÉNIX", 450, 285);

      // Rang
      ctx.fillStyle = "#ffd76b";
      ctx.font = "bold 27px Arial";
      ctx.fillText(rank, 450, 335);

      // Cartes financières
      const cards = [
        { x: 65, title: "PORTEFEUILLE", value: money },
        { x: 465, title: "BANQUE", value: bank }
      ];

      cards.forEach(card => {
        ctx.fillStyle = "#251638";
        ctx.fillRect(card.x, 375, 370, 105);

        ctx.strokeStyle = "#d6a83e";
        ctx.lineWidth = 2;
        ctx.strokeRect(card.x, 375, 370, 105);

        ctx.fillStyle = "#f8cf65";
        ctx.font = "bold 21px Arial";
        ctx.fillText(card.title, card.x + 185, 410);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 30px Arial";
        ctx.fillText(card.value.toLocaleString("fr-FR"), card.x + 185, 455);
      });

      // Fortune totale
      ctx.fillStyle = "#f8cf65";
      ctx.font = "bold 25px Arial";
      ctx.fillText("FORTUNE TOTALE", 450, 530);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 38px Arial";
      ctx.fillText(`${total.toLocaleString("fr-FR")} PIÈCES`, 450, 575);

      ctx.fillStyle = "#ffbd68";
      ctx.font = "italic 19px Arial";
      ctx.fillText(joke, 450, 610);

      const filePath = path.join(__dirname, "cache_balance.png");
      await fs.writeFile(filePath, canvas.toBuffer("image/png"));

      return api.sendMessage({
        attachment: fs.createReadStream(filePath)
      }, event.threadID, () => {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }, event.messageID);

    } catch (error) {
      console
