// generateEmbeddings.js
require('dotenv').config();
const fs = require('fs');
const { OpenAI } = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
async function embedFAQs() {
  const faqs = JSON.parse(fs.readFileSync('faq.json', 'utf8'));
  const questions = faqs.map(faq => faq.question);

  const embeddings = [];
  for (const question of questions) {
    // const response = await openai.embeddings.create({
    //   model: "text-embedding-3-small",
    //   input: question
    // });
    // embeddings.push(response.data[0].embedding);
    try {
      const response = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: question
      });
      embeddings.push(response.data[0].embedding);
    } catch (error) {
      console.error("Failed to generate embedding:", question);
      console.error(error.message);
      embeddings.push(null); // optional: push null to maintain array length
    }

    await delay(200); // 
  }

  const embeddedFAQs = faqs.map((faq, i) => ({
    ...faq,
    embedding: embeddings[i]
  }));

  fs.writeFileSync('embedded_faqs.json', JSON.stringify(embeddedFAQs, null, 2));
  console.log("Embeddings generated and saved.");
}

embedFAQs();
