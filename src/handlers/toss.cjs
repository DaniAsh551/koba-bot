const { Message, Client, AttachmentBuilder } = require("discord.js");
const { createHandler, EVENT_TYPE } = require("../createHandler.cjs");
const { getUserProp } = require("../helper.cjs");
const KEY = "toss";

/**
 *
 * @param {{ args:string[], message:Message, config:any, client:Client }} param0
 */
async function toss({ args, message, config, handlers }) {
  let toss = "Tossing Coin",
    heads = "Its Heads!",
    tails = "Its Tails!",
    duration = 1500,
    aToss = null,
    aHeads = null,
    aTails = null,
    noAnim = args.length > 0 && args[0].toLowerCase().startsWith("n");

  if (config.coinToss) {
    duration = config.coinToss.duration || duration;
    aToss = config.coinToss.toss;
    aHeads = config.coinToss.heads;
    aTails = config.coinToss.tails;
  }

  if (!noAnim && aToss) {
    let tossA = new AttachmentBuilder(aToss, { name: 'atoss.gif'});
    setTimeout(
      () => {
        let isHeads = Math.random() >= 0.5;
        let attachment =
          isHeads && aHeads
            ? new AttachmentBuilder(aHeads, { name: 'aHeads.png'})
            : !isHeads && aTails
              ? new AttachmentBuilder(aTails, { name: 'atails.png'})
              : null;

        message.reply({
          content: isHeads ? heads : tails,
          files: [attachment],
        });
      },
      Math.max(200, duration - 1000),
    );

    message.channel
      .send({ 
        content: toss, 
        files: [tossA] 
      })
      .then((m) => {
        setTimeout(() => {
          m.delete();
        }, duration);
      })
      .catch((e) => {});
  } else {
    let isHeads = Math.random() >= 0.5;
    message.reply({ content: isHeads ? heads : tails });
  }
}

module.exports = createHandler(
  KEY,
  toss,
  EVENT_TYPE.MESSAGE,
  "Toss a coin.\nUsage: toss [noanim:OPTIONAL]",
);
