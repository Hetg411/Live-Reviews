
const API_URL = '/api/reviews';

const reviewList = document.querySelector('#review-list');
const statusMessage = document.querySelector('#status-message');
const realtimeStatus = document.querySelector('#realtime-status');

// Format date
function formatDate(dateValue) {
    const date = new Date(dateValue);

    return new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
    }).format(date);
}

// Display reviews
function renderReviews(reviews) {
    reviewList.replaceChildren();

    if (reviews.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.className = 'empty-state';
        cell.colSpan = 6;
        cell.textContent = 'No reviews to show yet.';

        row.appendChild(cell);
        reviewList.appendChild(row);

        return;
    }

    for (let i = 0; i < reviews.length; i++) {
        const review = reviews[i];

        const row = document.createElement('tr');

        // Review number
        const numberCell = document.createElement('td');
        numberCell.className = 'review-number';

        let number = i + 1;

        if (number < 10) {
            number = '0' + number;
        }

        numberCell.textContent = number;

        // Review title
        const titleCell = document.createElement('td');
        titleCell.className = 'review-title';
        titleCell.textContent = review.title;

        // Review content
        const contentCell = document.createElement('td');
        contentCell.textContent = review.content;

        // Review date
        const dateCell = document.createElement('td');
        dateCell.className = 'review-date';
        dateCell.textContent = formatDate(review.createdAt);

        // Edit button
        const editCell = document.createElement('td');
        const editLink = document.createElement('a');

        editLink.className = 'table-action table-action-edit';
        editLink.href = './edit.html?id=' + encodeURIComponent(review._id);
        editLink.textContent = 'Edit';

        editCell.appendChild(editLink);

        // Delete button
        const deleteCell = document.createElement('td');
        const deleteButton = document.createElement('button');

        deleteButton.className = 'table-action table-action-delete';
        deleteButton.type = 'button';
        deleteButton.textContent = 'Delete';

        deleteButton.addEventListener('click', function () {
            deleteReview(review._id, deleteButton);
        });

        deleteCell.appendChild(deleteButton);

        // Add cells to row
        row.appendChild(numberCell);
        row.appendChild(titleCell);
        row.appendChild(contentCell);
        row.appendChild(dateCell);
        row.appendChild(editCell);
        row.appendChild(deleteCell);

        reviewList.appendChild(row);
    }
}

// Load all reviews
async function loadReviews() {
    statusMessage.className = 'loading-message';
    statusMessage.textContent = 'Loading reviews...';

    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load reviews.');
        }

        renderReviews(data.reviews);

        statusMessage.textContent = '';

    } catch (error) {
        statusMessage.className = 'form-error';
        statusMessage.textContent = error.message;
    }
}

// Delete a review
async function deleteReview(reviewId, deleteButton) {
    const confirmDelete = window.confirm('Delete this review?');

    if (!confirmDelete) {
        return;
    }

    deleteButton.disabled = true;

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

        await loadReviews();

    } catch (error) {
        statusMessage.className = 'form-error';
        statusMessage.textContent = error.message;

        deleteButton.disabled = false;
    }
}

// Socket.IO connection
if (typeof io === 'function') {
    const socket = io();

    socket.on('connect', function () {
        realtimeStatus.hidden = true;
        realtimeStatus.textContent = '';
    });

    socket.on('connect_error', function (error) {
        realtimeStatus.className = 'form-error';
        realtimeStatus.textContent =
            'Live updates are unavailable. Refresh to see the latest reviews.';

        realtimeStatus.hidden = false;

        console.error('Socket connection error:', error.message);
    });

    // Listen for review changes
    socket.on('review:created', loadReviews);
    socket.on('review:updated', loadReviews);
    socket.on('review:deleted', loadReviews);

} else {
    realtimeStatus.className = 'form-error';
    realtimeStatus.textContent =
        'Live updates are unavailable. Refresh to see the latest reviews.';

    realtimeStatus.hidden = false;
}

// Load reviews when page opens
loadReviews();
