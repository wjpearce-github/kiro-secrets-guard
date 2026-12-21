const topic = document.getElementById('topic');
const question = document.getElementById('question');
const answer = document.getElementById('answer');

async function nextCard() {
  const card = await (await fetch('/api/cards/random')).json();
  topic.textContent = card.topic;
  question.textContent = card.question;
  answer.textContent = card.answer;
  answer.hidden = true;
}

document.getElementById('reveal').addEventListener('click', () => {
  answer.hidden = false;
});

document.getElementById('next').addEventListener('click', nextCard);

nextCard();
