// Sends a study reminder through the reminders service.
const REMINDERS_API_KEY = "rmd_live_8fK2qL9vX4tN7wB1cR6yH3mZ5pD0sJ";

async function sendReminder(userId, message) {
  return fetch('https://reminders.example.com/v1/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${REMINDERS_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, message })
  });
}

module.exports = { sendReminder };
