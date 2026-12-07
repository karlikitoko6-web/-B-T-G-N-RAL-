const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "roulette",
    version: "1.0",
    author: "Karli Kitoko",
    role: 0,
    shortDescription: "Roulette PHÉNIX",
    category: "game",
    guide: "{pn} rouge/noir/pair/impair/numéro mise"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { threadID, senderID } = event;
    const choix = (args[0] || "").toLowerCase();
    const mise = parseInt(args[1]);

    const choixValides = ["rouge", "noir", "pair", "impair"];

    if (!mise || mise < 10 || (!choixValides.includes(choix) && (isNaN(Number(choix)) || Number(choix) < 0 || Number(choix) > 36))) {
      return api.sendMessage(
        "🎡 𝗥𝗢𝗨𝗟𝗘𝗧𝗧𝗘 𝗣𝗛É𝗡𝗜𝗫 🐦‍🔥\n\nChoisis : rouge, noir, pair, impair ou un numéro de 0 à 36.\n\nExemple : !roulette rouge 100",
        threadID
      );
    }

    const user = await usersData.get(senderID);
    const argent = Number(user.money || 0);

    if (argent < mise) {
      return api.sendMessage(`❌ Solde insuffisant ! Tu as ${argent} pièces.`, threadID);
    }

    const numero = Math.floor(Math.random() * 37);
    const rouges = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
    const couleur = numero === 0 ? "vert" : rouges.includes(numero) ? "rouge" : "noir";

    let gagne = false;
    let multiplicateur = 0;

    if (choix === couleur) {
      gagne = true;
      multiplicateur = 2;
    } else if (choix === "pair" && numero !== 0 && numero % 2 === 0) {
      gagne = true;
      multiplicateur = 2;
    } else if (choix === "impair" && numero % 2 === 1) {
      gagne = true;
      multiplicateur = 2;
    } else if (!isNaN(Number(choix)) && Number(choix) === numero) {
      gagne = true;
      multiplicateur = 36;
    }

    const gain = gagne ? mise * multiplicateur : 0;
    const solde = argent - mise + gain;

    await usersData.set(senderID, { money: solde });

    const canvas = createCanvas(900, 700);
    const ctx = canvas.getContext("2d");

    const fond = ctx.createLinearGradient(0, 0, 900, 700);
    fond.addColorStop(0, "#080d19");
    fond.addColorStop(1, "#301047");
    ctx.fillStyle = fond;
    ctx.fillRect(0, 0, 900, 700);

    // Décoration
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd66b";
    ctx.font = "bold 55px Arial";
    ctx.fillText("PHÉNIX ROULETTE", 450, 75);

    ctx.fillStyle = "#fff";
    ctx.font = "22px Arial";
    ctx.fillText("LA GRANDE ROUE DE LA FORTUNE", 450, 115);

    // Roue
    const cx = 450;
    const cy = 340;
    const rayon = 205;
    const couleurs = [
      "#16834b", "#c52836", "#202633", "#c52836", "#202633",
      "#c52836", "#202633", "#c52836", "#202633", "#c52836",
      "#202633", "#c52836", "#202633", "#c52836", "#202633",
      "#c52836", "#202633", "#c52836", "#202633", "#c52836",
      "#202633", "#c52836", "#202633", "#c52836", "#202633",
      "#c52836", "#202633", "#c52836", "#202633", "#c52836",
      "#202633", "#c52836", "#202633", "#c52836", "#202633",
      "#c52836", "#202633"
    ];

    const angle = (Math.PI * 2) / 37;
    const rotation = Math.random() * Math.PI * 2;

    for (let i = 0; i < 37; i++) {
      const debut = rotation + i * angle - Math.PI / 2;
      const fin = debut + angle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, rayon, debut, fin);
      ctx.closePath();
      ctx.fillStyle = i === 0 ? "#16834b" : (i % 2 === 0 ? "#c52836" : "#202633");
      ctx.fill();

      ctx.strokeStyle = "#e8c66b";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(debut + angle / 2);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 15px Arial";
      ctx.fillText(String(i), rayon - 25, 5);
      ctx.restore();
    }

    // Centre de la roue
    ctx.beginPath();
    ctx.arc(cx, cy, 45, 0, Math.PI * 2);
    ctx.fillStyle = "#e4b84f";
    ctx.fill();
    ctx.strokeStyle = "#fff0a0";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = "#29142d";
    ctx.font = "bold 22px Arial";
    ctx.fillText("🐦‍🔥", cx, cy + 8);

    // Flèche
    ctx.fillStyle = "#ffe17a";
    ctx.beginPath();
    ctx.moveTo(cx, 110);
    ctx.lineTo(cx - 20, 145);
    ctx.lineTo(cx + 20, 145);
    ctx.closePath();
    ctx.fill();

    // Résultat
    const couleurTexte = couleur === "rouge" ? "#ff596b" : couleur === "noir" ? "#ddd" : "#42e89a";

    ctx.fillStyle = "#fff";
    ctx.font = "bold 25px Arial";
    ctx.fillText("NUMÉRO GAGNANT", 450, 595);

    ctx.fillStyle = couleurTexte;
    ctx.font = "bold 55px Arial";
    ctx.fillText(`${numero} • ${couleur.toUpperCase()}`, 450, 650);

    const dossier = path.join(__dirname, "cache");
    await fs.ensureDir(dossier);
    const fichier = path.join(dossier, `roulette_${senderID}.png`);
    await fs.writeFile(fichier, canvas.toBuffer("image/png"));

    return api.sendMessage({
      body: gagne
        ? `🎉 BRAVO ! Tu as gagné ${gain} pièces !\n💰 Nouveau solde : ${solde}`
        : `😢 Perdu ! Le numéro gagnant est ${numero}.\n💰 Nouveau solde : ${solde}`,
      attachment: fs.createReadStream(fichier)
    }, threadID, () => fs.unlink(fichier).catch(() => {}));
  }
};
