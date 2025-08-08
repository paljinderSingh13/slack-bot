require('dotenv').config();
const fs = require('fs');
const { OpenAI } = require('openai');
const cosineSimilarity = require('compute-cosine-similarity');
const { App } = require('@slack/bolt');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

// Load embedded FAQs
const embeddedFAQs = JSON.parse(fs.readFileSync('embedded_faqs.json', 'utf8'));

/**
 * Get embedding for the user query
 */
async function getEmbedding(text) {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text
  });
  return response.data[0].embedding;
}

/**
 * Find top matching FAQs using cosine similarity
 */
async function findMatchingFAQs(query, topK = 3) {
  const queryEmbedding = await getEmbedding(query);

  const scoredFAQs = embeddedFAQs.map(faq => {
    const score = cosineSimilarity(queryEmbedding, faq.embedding);
    return { ...faq, score };
  });

  // Sort by similarity (descending)
  const topMatches = scoredFAQs.sort((a, b) => b.score - a.score).slice(0, topK);

  return topMatches;
}

app.event('app_mention', async ({ event, say }) => {
  try {
    console.log("Raw event.text:", event.text);

    // Remove bot mention
    const userQuestion = event.text.replace(/<@[^>]+>/, '').trim();
    const cleanText = text => text.toLowerCase().replace(/[^\w\s]/gi, '').trim();
    const cleanedQuestion = cleanText(userQuestion);

    console.log("Cleaned question:", cleanedQuestion);

    // Vector search
    const results = await findMatchingFAQs(cleanedQuestion);
    console.log("Matching Results:", results);

    await say(`User question: "${userQuestion}"`);

    if (results.length > 0 && results[0].score > 0.3) {
      await say(results[0].answer);
    } else {
      await say("I'm sorry, I couldn't find an answer to your question.");
    }
  } catch (error) {
    console.error("Error in app_mention handler:", error);
    await say("There was an internal error while processing your request.");
  }
});

// app.event('message', async ({ event, say }) => {
//   // Ignore messages from bots (including itself)
//   if (event.subtype === 'bot_message') return;
//     const clean =     preprocessMessage(event.text)
//   await say(`Message preprocessing : "${clean}"`);
// });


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
