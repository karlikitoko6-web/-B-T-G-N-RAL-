// slot.js - Jeu SLOT pour TERRE PROMISE BOT
// Pièces virtuelles seulement, pas d'argent réel
// Commande : •slot 100  |  •slot 300k  |  •slot 30000

const fs = require('fs');
const path = './balances.json';

function getBalances() {
  try { return JSON.parse(fs.readFileSync(path)); }
  catch { return {}; }
}
function saveBalances(b) {
  fs.writeFileSync(path, JSON.stringify(b, null, 2));
}

// Convertir 300k -> 300000, 30000Uc -> 30000, 1M -> 1000000
function parseBet(text) {
  if (!text) return 100;
  let t = text.toLowerCase().replace(/uc|\$|k s|ks/g, '').trim();
  let mult = 1;
  if (t.endsWith('k')) { mult = 1000; t = t.slice(0, -1); }
  if (t.endsWith('m')) { mult = 1000000; t = t.slice(0, -1); }
  let n = parseInt(t);
  if (isNaN(n)) return 100;
  return n * mult;
}

module.exports = {
  name: "slot",
  category: "CASINO",
  description: "Jouer à la machine à sous",
  usage: "•slot <mise>  Ex: •slot 300k",

  // Pour ton index.js que je t'ai donné
  run: function(sender, args) {
    let balances = getBalances();
    if (!balances[sender]) balances[sender] = 1000;

    let mise = parseBet(args[0]);
    if (mise < 50) return "❌ Mise minimum : 50 pièces.\nEx : •slot 100";
    if (mise > 1000000) return "❌ Mise maximum : 1 000 000 pièces.";
    if (balances[sender] < mise) {
      return `❌ Tu n'as pas assez !\nTon solde : ${balances[sender]} pièces\nMise demandée : ${mise} pièces\nTape •daily pour avoir +100`;
    }

    const symboles = ['🍒', '🍋', '🍇', '💎', '⭐', '🔔', '🍊'];
    const poids = [30, 25, 20, 10, 8, 5, 2]; // plus c'est petit, plus c'est rare

    function tirer() {
      let r = Math.random() * 100;
      let total = 0;
      for (let i = 0; i < symboles.length; i++) {
        total += poids[i];
        if (r <= total) return symboles[i];
      }
      return symboles[0];
    }

    // Grille 3x3 comme sur ta photo
    let grille = [];
    for (let i = 0; i < 3; i++) {
      let ligne = [];
      for (let j = 0; j < 3; j++) ligne.push(tirer());
      grille.push(ligne);
    }

    let ligneMilieu = grille[1];
    let gain = 0;
    let message = "";

    // On vérifie la ligne du milieu
    if (ligneMilieu[0] === ligneMilieu[1] && ligneMilieu[1] === ligneMilieu[2]) {
      // 3 pareils = GAGNÉ
      if (ligneMilieu[0] === '💎') gain = mise * 10;
      else if (ligneMilieu[0] === '⭐') gain = mise * 7;
      else if (ligneMilieu[0] === '🔔') gain = mise * 5;
      else if (ligneMilieu[0] === '🍇') gain = mise * 3;
      else gain = mise * 2.4; // comme sur ta photo : 300k -> 720k

      balances[sender] += gain;
      message = "🎉 GAGNÉ !";
    } else if (ligneMilieu[0] === ligneMilieu[1] || ligneMilieu[1] === ligneMilieu[2] || ligneMilieu[0] === ligneMilieu[2]) {
      // 2 pareils = petit gain
      gain = Math.floor(mise * 0.5);
      balances[sender] += gain;
      message = "🙂 Presque ! Petit gain";
    } else {
      // Perdu
      balances[sender] -= mise;
      gain = -mise;
      message = "😢 PERDU";
    }

    saveBalances(balances);

    return `🎰 TERRE PROMISE SLOT 🎰\n` +
      `Lucky Seven Deluxe\n` +
      `━━━━━━━━━━━━━━\n` +
      `| ${grille[0][0]} | ${grille[0][1]} | ${grille[0][2]} |\n` +
      `| ${grille[1][0]} | ${grille[1][1]} | ${grille[1][2]} |  <-- LIGNE\n` +
      `| ${grille[2][0]} | ${grille[2][1]} | ${grille[2][2]} |\n` +
      `━━━━━━━━━━━━━━\n` +
      `${message}\n` +
      `Mise : ${mise} pièces\n` +
      `Gain : ${gain > 0 ? '+' + gain : gain} pièces\n` +
      `Solde : ${balances[sender]} pièces\n` +
      `Tape •slot <mise> pour rejouer`;
  }
};
