require('dotenv').config();
const { App } = require('@slack/bolt');

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

app.event('app_mention', async ({ event, say }) => {
   
  await say(`Hello <@${event.user}>! How can I help you?`);
});

app.event('message', async ({ event, say }) => {
  // Ignore messages from bots (including itself)
  if (event.subtype === 'bot_message') return;
    const clean =     preprocessMessage(event.text)
  await say(`Message preprocessing : "${clean}"`);
});


function preprocessMessage(text) {
  if (!text) return '';

  // Convert to lowercase
  text = text.toLowerCase();

  // Replace emojis with words (basic mapping)
  const emojiMap = {
    '😀': 'happy',
    '😢': 'sad',
    '❤️': 'love',
    '👍': 'thumbs up',
    // Add more if needed
  };
  for (const emoji in emojiMap) {
    text = text.replaceAll(emoji, ` ${emojiMap[emoji]} `);
  }

  // Expand common abbreviations
  const abbrevMap = {
    'u': 'you',
    'r': 'are',
    'pls': 'please',
    'thx': 'thanks',
    'msg': 'message',
    'btw': 'by the way',
    'idk': 'i do not know',
    'lol': 'laughing',
    'omg': 'oh my god'
    // Add more as needed
  };
  text = text.split(' ').map(word => abbrevMap[word] || word).join(' ');

  // Remove punctuation
  text = text.replace(/[^a-zA-Z0-9\s]/g, '');

  // Normalize whitespace
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

(async () => {
  await app.start(3000);
  console.log('⚡️ Slack bot is running on http://localhost:3000');
})();
