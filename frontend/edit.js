
const API_URL = '/api/reviews';

// Get review ID from URL
const urlParams = new URLSearchParams(window.location.search);
const reviewId = urlParams.get('id');

// HTML elements
const form = document.querySelector('#review-form');
const titleInput = form.elements.title;
const contentInput = form.elements.content;
const statusMessage = document.querySelector('#status-message');

const deleteButton = document.querySelector('#delete-review');
const saveButton = form.querySelector('button[type="submit"]');

// Load existing review
async function loadReview() {
    if (!reviewId) {
        throw new Error('Review ID is missing.');
    }

    const response = await fetch(
        API_URL + '/' + encodeURIComponent(reviewId)
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Unable to load review.');
    }

    // Fill form with existing data
    titleInput.value = data.review.title;
    contentInput.value = data.review.content;
}

// Update review
async function updateReview(event) {
    event.preventDefault();

    statusMessage.hidden = true;

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (title === '' || content === '') {
        statusMessage.textContent =
            'Please enter both a title and review content.';

        statusMessage.hidden = false;
        return;
    }

    try {
        const response = await fetch(
            API_URL + '/' + encodeURIComponent(reviewId),
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: title,
                    content: content
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to update review.');
        }

        window.location.href = './index.html';

    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.hidden = false;
    }
}

// Delete review
async function deleteReview() {
    if (!window.confirm('Delete this review?')) {
        return;
    }

    statusMessage.hidden = true;

    try {
        const response = await fetch(
            API_URL + '/' + encodeURIComponent(reviewId),
            {
                method: 'DELETE'
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to delete review.');
        }

        window.location.href = './index.html';

    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.hidden = false;
    }
}

// Register event listeners
form.addEventListener('submit', updateReview);
deleteButton.addEventListener('click', deleteReview);

// Disable buttons initially
saveButton.disabled = true;
deleteButton.disabled = true;

// Load review when page opens
loadReview()
    .then(function () {
        saveButton.disabled = false;
        deleteButton.disabled = false;
    })
    .catch(function (error) {
        statusMessage.textContent = error.message;
        statusMessage.hidden = false;
    });
