// Flashcards for learning cloud security. Kept in memory.
const cards = [
  {
    id: 1,
    topic: 'Identity',
    question: 'What does least privilege mean?',
    answer: 'Give each person or service only the permissions it needs for its job, and nothing more.'
  },
  {
    id: 2,
    topic: 'Secrets',
    question: 'Where should an API key live in a web app?',
    answer: 'In an environment variable or a secrets manager, never in the source code.'
  },
  {
    id: 3,
    topic: 'Supply chain',
    question: 'Why audit your dependencies?',
    answer: 'A package you install can carry a known vulnerability into your app.'
  },
  {
    id: 4,
    topic: 'Web',
    question: 'What does a Content-Security-Policy header do?',
    answer: 'It tells the browser which sources of scripts, styles and other content it may load.'
  }
];

function listCards(topic) {
  if (!topic) return cards;
  return cards.filter((c) => c.topic.toLowerCase() === topic.toLowerCase());
}

function randomCard() {
  return cards[Math.floor(Math.random() * cards.length)];
}

function addCard({ topic, question, answer }) {
  const card = { id: cards.length + 1, topic, question, answer };
  cards.push(card);
  return card;
}

module.exports = { listCards, randomCard, addCard };
