// generateEmbeddings.js
require('dotenv').config();
const fs = require('fs');
const cohere = require('cohere-ai');

cohere.init(process.env.COHERE_API_KEY);

async function embedFAQs() {
  const faqs = JSON.parse(fs.readFileSync('faq.json', 'utf8'));
  const questions = faqs.map(faq => faq.question);

  const response = await cohere.embed({
    texts: questions,
    model: 'embed-english-v3.0',
    inputType: 'search_document' // good for semantic search
  });

  const embeddings = response.body.embeddings;

  const embeddedFAQs = faqs.map((faq, i) => ({
    ...faq,
    embedding: embeddings[i]
  }));

  fs.writeFileSync('embedded_faqs.json', JSON.stringify(embeddedFAQs, null, 2));
  console.log("Embeddings generated and saved using Cohere.");
}

embedFAQs();
