const axios = require("axios");
const { Readable } = require("stream");

global.temp ??= {};
global.temp.phenixWelcome ??= {};

module.exports = {
  config: {
    name: "welcome",
    version: "2.0.0",
    author: "PHÉNIX 🐦‍🔥",
    category: "events"
  },

  onStart: async function ({ event, message, api, threadsData }) {

    if (event.logMessageType !== "log:subscribe")
      return;

    return async function () {
      const threadID = event.threadID;
      const botID = api.getCurrentUserID();

      try {
        const added = event.logMessageData?.addedParticipants || [];

        // Si le bot rejoint lui-même le groupe
        if (added.some(user => user.userFbId == botID))
          return;

        const members = added.filter(
          user => user.userFbId != botID
        );

        if (!members.length)
          return;

        const threadData = await threadsData.get(threadID);

        if (threadData.settings.sendWelcomeMessage === false)
          return;

        const firstMember = members[0];

        const names = members.map(
          user => user.fullName || "Nouveau membre"
        );

        const mentions = members.map(user => ({
          tag: user.fullName || "Nouveau membre",
          id: user.userFbId
        }));

        let attachment = null;

        // Récupération de la photo de profil
        try {
          const userInfo = await new Promise(resolve => {
            api.getUserInfo(firstMember.userFbId, (err, info) => {
              resolve(err ? null : info?.[firstMember.userFbId]);
            });
          });

          const photoURL = userInfo?.thumbSrc;

          if (photoURL) {
            const response = await axios.get(photoURL, {
              responseType: "arraybuffer",
              timeout: 15000
            });

            attachment = Readable.from(
              Buffer.from(response.data)
            );
          }
        } catch (photoError) {
          console.log(
            "[PHENIX PHOTO]",
            photoError.message
          );
        }

        const groupName =
          threadData.threadName || "PHÉNIX EMPIRE";

        const body =
`🐦‍🔥 𝐏𝐇𝐄́𝐍𝐈𝐗 𝐄𝐌𝐏𝐈𝐑𝐄
━━━━━━━━━━━━━━━━━━

👑 BIENVENUE ${names.join(", ")} !

🔥 Heureux de vous accueillir dans :
${groupName}

🤝 Faites connaissance avec les membres.
📜 Respectez les règles du groupe.
🎮 Découvrez les jeux PHÉNIX.
🧠 Notre assistant est là pour vous aider.

━━━━━━━━━━━━━━━━━━
⚜️ PUISSANCE • HONNEUR • LÉGENDE
🔥 RENAÎTRE DES CENDRES 🐦‍🔥`;

        const form = {
          body,
          mentions
        };

        if (attachment)
          form.attachment = attachment;

        return message.send(form);

      } catch (error) {
        console.error("[PHENIX WELCOME]", error);
      }
    };
  }
};
