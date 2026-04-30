import { Client, GatewayIntentBits } from "discord.js";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Normalize bypass tricks
function normalize(text) {
  text = text.replace(/(.)\1{2,}/g, "$1$1"); // helloooo -> helloo
  text = text.replace(/\s{2,}/g, " "); // fix spacing

  const leetMap = {
    "0": "o",
    "1": "i",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t"
  };

  text = text.split("").map(c => leetMap[c] || c).join("");
  return text;
}

client.on("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const original = message.content;
  const cleaned = normalize(original);

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: `
You are a multilingual assistant.

Steps:
1. Fix spelling mistakes and normalize messy or intentionally distorted text.
2. Detect the language.
3. Translate it into clear English.

Respond ONLY in this format:
Corrected: <fixed sentence>
Language: <detected language>
Translation: <english translation>
          `
        },
        {
          role: "user",
          content: cleaned
        }
      ],
    });

    const reply = response.choices[0].message.content;

    await message.reply(`🌐 **Auto Translation**\n${reply}`);

console.log("API KEY LOADED:", !!process.env.OPENAI_API_KEY);
    
  } catch (err) {
    console.error("Error:", err);
  }
});

client.login(process.env.DISCORD_TOKEN);
