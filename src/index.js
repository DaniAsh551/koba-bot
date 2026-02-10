// load up the DiscordAPIError.js libraries
import {
  Client,
  GatewayIntentBits,
  Events,
  REST,
  Routes,
  EmbedBuilder,
  MessageFlags,
  SlashCommandBuilder,
  PermissionFlagsBits,
  InteractionContextType,
  ActivityType,
  PresenceUpdateStatus,
} from "discord.js";
import * as dotenv from "dotenv";
import fs from "fs";
import handlers from "./handlers/index.cjs";
import { getJoke, getRandom } from "./helper.cjs";
import { appConfig, getConfig } from "./config/index.cjs";
import { EVENT_TYPE } from "./createHandler.cjs";

// bot client
let client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
});

// set joke as activity

function setActivity() {
  client.user.setPresence({
    activities: [
      {
        name: getJoke(),
        type: ActivityType.Playing,
      },
    ],
    status: "online",
  });
}
// set activity every 12 hrs
setInterval(setActivity, 43200000);

client.on(Events.ClientReady, async () => {
  // This event will run if the bot starts, and logs in, successfully.
  console.log(
    `Bot has started, with ${client.users.cache.size} users, in ${client.channels.cache.size} channels of ${client.guilds.cache.size} guilds.`,
  );

  setTimeout(() => {
    client.user
      .setAvatar(fs.readFileSync(import.meta.dirname + "/avatar.png"))
      //   suppress avater set errors
      .catch(() => {});
  }, 5000);

  // Example of changing the bot's playing game to something useful. `client.user` is what the
  // docs refer to as the "ClientUser".
  setActivity();
});

client.on(Events.GuildCreate, (guild) => {
  // This event triggers when the bot joins a guild
  console.log(
    `New guild joined: ${guild.name} (id: ${guild.id}). This guild has ${guild.memberCount} members!`,
  );
  setActivity();
});

client.on(Events.GuildDelete, (guild) => {
  // this event triggers when the bot is removed from a guild
  console.log(`I have been removed from: ${guild.name} (id: ${guild.id})`);
  setActivity();
});

// Event type based handlers
Object.keys(handlers)
  .filter((k) => handlers[k].type === EVENT_TYPE.EVENT)
  .forEach(async (handlerKey) => {
    try {
      let handler = handlers[handlerKey];
      client.on(Events.HandlerKey, function () {
        let args = arguments;
        try {
          if (
            handler.predicate &&
            !handler.predicate({ args, client, handlers })
          )
            return;

          handler[handlerKey]({ args, client, handlers });
        } catch (e) {
          console.error(handlerKey, e);
        }
      });
    } catch (e) {
      console.error(e);
    }
  });

//   This event will run on every single message received, from any channel or DM.
client.on(Events.MessageCreate, async (message) => {
  // It's good practice to ignore other bots. This also makes your bot ignore itself
  // and not get into a spam loop (we call that "botception").
  if (message.author.bot) return;
  let guildId = message.guild.id;

  // ignore dms
  if (!guildId) {
    await message.member
      .createDM(true)
      .then((dm) =>
        dm
          .send(
            "Im sorry i cannot assist you in dms yet, Sorry! :face_with_spiral_eyes:",
          )
          .catch((ex) => {}),
      )
      .catch((ex) => {});
    return;
  }
  let config = appConfig(guildId, "app.json");

  let prefixes = config.additionalPrefixes || [];
  prefixes.push(config.prefix || "/");

  // its also good practice to ignore messages without our prefix, which is set in our config
  if (
    prefixes.filter((prefix) => message.content.startsWith(prefix)).length < 1
  )
    return;

  //   here we seperate our commands and arguments
  //   e.g. if we have the message "+say Is this real life?", we'll get the following
  //   command =say
  //   args = ["Is", "this", "real", "life?"]

  const args = message.content.slice(config.prefix.length).trim().split(/ +/g);
  const command = args.shift().toLowerCase().trim();

  // Let's go with a few common example commands! Feel free to delete or change those.
  if (handlers[command] && handlers[command].type === EVENT_TYPE.MESSAGE) {
    let handler = handlers[command];
    if (
      handler.predicate &&
      !handler.predicate({ args, message, config, client })
    )
      return;

    let resp = await handlers[command][command]({
      args,
      message,
      config,
      client,
      handlers,
    });
    if (!!resp) {
      try {
        await message.reply(resp);
      } catch (e) {
        console.error(e)
      }
    }
  } else {
    let resp = await handlers.help.help({
      args,
      message,
      config,
      client,
      handlers,
    });
    if (!!resp) await message.reply(resp);
  }
});

// Read token from env

const token =
  process.env.TOKEN ||
  fs
    .readFileSync(import.meta.dirname + "/.env", {
      encoding: "utf-8",
    })
    .split("\n")
    .filter((x) => x.startsWith("TOKEN="))[0]
    .replace("TOKEN=", "");

client.login(token);

//expose web endpoint if on production
// if (!!process.env.NODE_ENV) {
//   const express = require("express");
//   const app = express();
//   app.get("/", (req, res) => res.send("Bot is running"));

//   app.listen(process.env.PORT || 3000, () =>
//     console.log("Started web endpoint")
//   );
// }
