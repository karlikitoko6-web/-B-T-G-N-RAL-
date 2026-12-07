const { createCanvas } = require("canvas");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "roulette",
    version: "1.0.0",
    author: "TERRE PROMISE",
    countDown: 5,
    role: 0,
    shortDescription: "Joue à la roulette PHÉNIX",
    category: "jeux",
    guide: "{pn} rouge 1000 | noir 1000 | pair 1000 | impair 1000 | 17 1000"
  },

  onStart: async function ({ api, event, args, usersData }) {
    const threadID = event.threadID;
    const senderID = event.senderID;

    const choix = String(args[0] || "").toLowerCase();
    const mise = Math.floor(Number(args[1]) || 1000);

    const choixValides = ["rouge", "noir", "zero", "zéro", "pair", "impair", "1-18", "19-36"];
    const numeroChoisi = /^\d+$/.test(choix) ? Number(choix) : null;

    if ((!choixValides.includes(choix) && numeroChoisi === null) ||
        (numeroChoisi !== null && (numeroChoisi < 0 || numeroChoisi > 36))) {
      return api.sendMessage(
        "🎡 PHÉNIX ROULETTE — TERRE PROMISE\n\n" +
        "Choisis ton pari :\n" +
        "🔴 !roulette rouge 1000\n" +
        "⚫ !roulette noir 1000\n" +
        "🟢 !roulette zero 1000\n" +
        "🔢 !roulette 17 1000\n" +
        "⚖️ !roulette pair 1000 ou impair 1000\n" +
        "⬇️ !roulette 1-18 1000 ou 19-36 1000\n\n" +
        "Mise minimale : 100 pièces.",
        threadID,
        event.messageID
      );
    }

    if (!Number.isFinite(mise) || mise < 100 || mise > 1000000) {
      return api.sendMessage("❌ La mise doit être comprise entre 100 et 1 000 000 pièces.", threadID, event.messageID);
    }

    let user;
    try {
      user = await usersData.get(senderID);
    } catch (e) {
      return api.sendMessage("❌ Impossible de lire ton solde pour le moment.", threadID, event.messageID);
    }

    const solde = Number(user.money || 0);
    if (solde < mise) {
      return api.sendMessage(
        `❌ Solde insuffisant !\n💰 Ton solde : ${solde.toLocaleString("fr-FR")} pièces\n🎯 Ta mise : ${mise.toLocaleString("fr-FR")} pièces`,
        threadID,
        event.messageID
      );
    }

    const rouges = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
    const numero = Math.floor(Math.random() * 37);
    const couleur = numero === 0 ? "zero" : rouges.has(numero) ? "rouge" : "noir";

    let gagne = false;
    let multiplicateur = 0;
    const pari = choix === "zéro" ? "zero" : choix;

    if (numeroChoisi !== null) {
      gagne = numero === numeroChoisi;
      multiplicateur = 35;
    } else if (pari === "rouge" || pari === "noir" || pari === "zero") {
      gagne = couleur === pari;
      multiplicateur = 35;
    } else if (pari === "pair") {
      gagne = numero !== 0 && numero % 2 === 0;
      multiplicateur = 1;
    } else if (pari === "impair") {
      gagne = numero % 2 === 1;
      multiplicateur = 1;
    } else if (pari === "1-18") {
      gagne = numero >= 1 && numero <= 18;
      multiplicateur = 1;
    } else if (pari === "19-36") {
      gagne = numero >= 19 && numero <= 36;
      multiplicateur = 1;
    }

    const gainBrut = gagne ? mise * (multiplicateur + 1) : 0;
    const nouveauSolde = solde - mise + gainBrut;

    try {
      await usersData.set(senderID, {
        ...user,
        money: nouveauSolde,
        data: user.data || {}
      });
    } catch (e) {
      return api.sendMessage("❌ Impossible d'enregistrer le résultat dans ton solde.", threadID, event.messageID);
    }

    const couleurTexte = couleur === "rouge" ? "ROUGE 🔴" : couleur === "noir" ? "NOIR ⚫" : "ZÉRO 🟢";
    const pariTexte = numeroChoisi !== null ? `numéro ${numeroChoisi}` : pari.toUpperCase();
    const messageResultat = gagne
      ? `🎉 BRAVO ! Ton pari ${pariTexte} est gagnant !`
      : `😅 Perdu ! Ton pari était ${pariTexte}.`;

    const canvas = createCanvas(1200, 900);
    const ctx = canvas.getContext("2d");

    const fond = ctx.createLinearGradient(0, 0, 1200, 900);
    fond.addColorStop(0, "#08001c");
    fond.addColorStop(0.5, "#250044");
    fond.addColorStop(1, "#050018");
    ctx.fillStyle = fond;
    ctx.fillRect(0, 0, 1200, 900);

    for (let i = 0; i < 100; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.6 + 0.15})`;
      ctx.beginPath();
      ctx.arc(Math.random() * 1200, Math.random() * 900, Math.random() * 2 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "#ffc52e";
    ctx.lineWidth = 9;
    ctx.shadowColor = "#ff8500";
    ctx.shadowBlur = 22;
    roundRect(ctx, 25, 25, 1150, 850, 28);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd34e";
    ctx.font = "bold 76px Arial";
    ctx.fillText("🐦‍🔥 PHÉNIX ROULETTE", 600, 115);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px Arial";
    ctx.fillText("TERRE PROMISE • TENTE TA CHANCE !", 600, 160);

    ctx.fillStyle = "#150329";
    ctx.strokeStyle = "#d84dff";
    ctx.lineWidth = 4;
    roundRect(ctx, 75, 195, 1050, 82, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 29px Arial";
    ctx.textAlign = "left";
    ctx.fillText(`MEMBRE : ${user.name || "Joueur"}`, 105, 247);
    ctx.textAlign = "right";
    ctx.fillStyle = "#ffe34d";
    ctx.fillText(`SOLDE : ${nouveauSolde.toLocaleString("fr-FR")} pièces`, 1095, 247);

    const cx = 600, cy = 455, r = 205;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 18, 0, Math.PI * 
