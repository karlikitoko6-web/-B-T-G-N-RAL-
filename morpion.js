const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

const cacheDir = path.join(__dirname, "cache");
if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });

function checkWin(b) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (const [a, c, d] of wins) {
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line: [a, c, d] };
  }
  if (b.every(x => x !== null)) return { winner: "DRAW", line: [] };
  return null;
}

function botMove(b) {
  const empty = b.map((v, i) => (v === null ? i : -1)).filter(i => i !== -1);
  for (const sym of ["O", "X"]) {
    for (const i of empty) {
      const copy = [...b];
      copy[i] = sym;
      if (checkWin(copy)?.winner === sym) return i;
    }
  }
  if (b[4] === null) return 4;
  return empty[Math.floor(Math.random() * empty.length)];
}

function drawBoard(board, subtitle, winLine = []) {
  const canvas = createCanvas(600, 680);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, 600, 680);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 30px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MORPION", 300, 45);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "20px sans-serif";
  ctx.fillText(subtitle, 300, 75);

  const size = 160, startX = 60, startY = 100;
  for (let i = 0; i < 9; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    const x = startX + col * size, y = startY + row * size;

    ctx.fillStyle = winLine.includes(i) ? "#1e3a8a" : "#1e293b";
    ctx.fillRect(x + 6, y + 6, size - 12, size - 12);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 6, y + 6, size - 12, size - 12);

    const val = board[i];
    if (val === "X") {
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x + 38, y + 38);
      ctx.lineTo(x + size - 38, y + size - 38);
      ctx.moveTo(x + size - 38, y + 38);
      ctx.lineTo(x + 38, y + size - 38);
      ctx.stroke();
    } else if (val === "O") {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, size / 2 - 36, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#475569";
      ctx.font = "bold 36px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), x + size / 2, y + size / 2);
      ctx.textBaseline = "alphabetic";
    }
  }

  ctx.fillStyle = "#64748b";
  ctx.font = "18px sans-serif";
  ctx.fillText("Réponds avec un chiffre de 1 à 9", 300, 645);

  const file = path.join(cacheDir, `morpion_${Date.now()}_${Math.random()}.png`);
  fs.writeFileSync(file, canvas.toBuffer("image/png"));
  return file;
}

module.exports = {
  config: {
    name: "morpion",
    aliases: ["ttt", "tictactoe"],
    version: "1.0",
    author: "KARLI",
    countDown: 5,
    role: 0,
    description: { en: "Jeu de morpion avec image (Solo ou 1v1)" },
    category: "game",
    guide: { en: "{pn} [mise] ou {pn} @ami [mise]" }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const mentions = Object.keys(event.mentions || {});
    const opponent = mentions[0] || "BOT";
    if (opponent === event.senderID) return message.reply("❌ Tu ne peux pas jouer contre toi-même.");

    const bet = Math.max(0, parseInt(args.find(a => !isNaN(a))) || 0);
    const p1 = await usersData.get(event.senderID);
    if ((p1?.money || 0) < bet) return message.reply(`❌ Solde insuffisant (${p1?.money || 0}$).`);

    if (opponent !== "BOT") {
      const p2 = await usersData.get(opponent);
      if ((p2?.money || 0) < bet) return message.reply("❌ Ton adversaire n'a pas assez d'argent pour cette mise.");
    }

    const board = Array(9).fill(null);
    const p1Name = p1?.name || "Joueur 1";
    const p2Name = opponent === "BOT" ? "Bot IA" : (await usersData.getName(opponent));
    const img = drawBoard(board, `Tour de ${p1Name} (X) | Mise: ${bet}$`);

    message.reply({
      body: `🎮 Morpion lancé !\n❌ ${p1Name} vs ⭕ ${p2Name}\nRéponds à ce message avec un numéro (1-9).`,
      attachment: fs.createReadStream(img)
    }, (err, info) => {
      try { fs.unlinkSync(img); } catch {}
      if (err || !info) return;
      global.GoatBot.onReply.set(info.messageID, {
        commandName: this.config.name,
        board,
        players: { X: event.senderID, O: opponent },
        names: { X: p1Name, O: p2Name },
        turn: "X",
        bet
      });
    });
  },

  onReply: async function ({ message, event, Reply, usersData }) {
    const { board, players, names, turn, bet } = Reply;
    if (event.senderID !== players[turn]) return;

    const pos = parseInt(event.body.trim()) - 1;
    if (isNaN(pos) || pos < 0 || pos > 8 || board[pos] !== null) {
      return message.reply("⚠️ Choisis une case libre entre 1 et 9.");
    }

    board[pos] = turn;
    let res = checkWin(board);
    let nextTurn = turn === "X" ? "O" : "X";

    if (!res && players[nextTurn] === "BOT") {
      const bPos = botMove(board);
      if (bPos !== undefined) board[bPos] = "O";
      res = checkWin(board);
      nextTurn = "X";
    }

    if (res) {
      let msg = "";
      if (res.winner === "DRAW") {
        msg = "🤝 Match nul ! Personne ne perd sa mise.";
      } else {
        const winID = players[res.winner];
        const loseID = players[res.winner === "X" ? "O" : "X"];
        const gain = bet > 0 ? bet : 100;
        if (winID !== "BOT") {
          const wData = await usersData.get(winID);
          await usersData.set(winID, { money: (wData?.money || 0) + gain });
        }
        if (loseID !== "BOT" && bet > 0) {
          const lData = await usersData.get(loseID);
          await usersData.set(loseID, { money: Math.max(0, (lData?.money || 0) - bet) });
        }
        msg = `🏆 Victoire de ${names[res.winner]} (+${gain}$) !`;
      }

      const img = drawBoard(board, msg, res.line);
      return message.reply({ body: msg, attachment: fs.createReadStream(img) }, () => {
        try { fs.unlinkSync(img); } catch {}
      });
    }

    const img = drawBoard(board, `Tour de ${names[nextTurn]} (${nextTurn})`);
    message.reply({
      body: `👉 Au tour de ${names[nextTurn]} (${nextTurn}) !`,
      attachment: fs.createReadStream(img)
    }, (err, info) => {
      try { fs.unlinkSync(img); } catch {}
      if (err || !info) return;
      global.GoatBot.onReply.set(info.messageID, {
        commandName: "morpion",
        board,
        players,
        names,
        turn: nextTurn,
        bet
      });
    });
  }
};
