
const API_URL = '/api/reviews';

const form = document.querySelector('#review-form');
const statusMessage = document.querySelector('#status-message');

// Handle form submission
async function handleSubmit(event) {
    event.preventDefault();

    statusMessage.hidden = true;

    // Get form values
    const title = form.elements.title.value.trim();
    const content = form.elements.content.value.trim();

    // Validate input
    if (title === '' || content === '') {
        statusMessage.textContent = 'Please enter both a title and review content.';
        statusMessage.hidden = false;
        return;
    }

    try {
        // Send POST request
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                content: content
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to save review.');
        }

        // Redirect after successful creation
        window.location.href = './index.html';

    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.hidden = false;
    }
}

// Register submit event
form.addEventListener('submit', handleSubmit);
