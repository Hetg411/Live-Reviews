
const mongoose = require('mongoose');
const Review = require('../database/models/review');

const getAllReviews = async (req, res) => {
  const reviews = await Review.find().sort({ createdAt: -1 });
  res.status(200).json({ reviews });
};

const getReviewById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid review ID.' });
  }

  const review = await Review.findById(id);

  if (!review) {
    return res.status(404).json({ message: 'Review not found.' });
  }

  res.status(200).json({ review });
};

const createReview = async (req, res) => {
  const { title, content } = req.body || {};

  if (
    typeof title !== 'string' ||
    typeof content !== 'string' ||
    !title.trim() ||
    !content.trim()
  ) {
    return res.status(400).json({
      message: 'Title and content must be non-empty strings.'
    });
  }

 const review = new Review({
  title: title.trim(),
  content: content.trim()
});

await review.save();

const io = req.app.get('io');

if (io) {
  io.emit('review:created', review);
}

  res.status(201).json({ review });
};

const updateReview = async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body || {};

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid review ID.' });
  }

  if (
    typeof title !== 'string' ||
    typeof content !== 'string' ||
    !title.trim() ||
    !content.trim()
  ) {
    return res.status(400).json({
      message: 'Title and content must be non-empty strings.'
    });
  }

  const review = await Review.findByIdAndUpdate(
    id,
    { title: title.trim(), content: content.trim() },
    { new: true, runValidators: true }
  );

  if (!review) {
    return res.status(404).json({ message: 'Review not found.' });
  }

  req.app.get('io')?.emit('review:updated', review);

  res.status(200).json({ review });
};

const deleteReview = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid review ID.' });
  }

  const review = await Review.findByIdAndDelete(id);

  if (!review) {
    return res.status(404).json({ message: 'Review not found.' });
  }

  req.app.get('io')?.emit('review:deleted', {
    reviewId: review._id
  });

  res.status(200).json({
    message: 'Review deleted successfully.'
  });
};

module.exports = {
  createReview,
  deleteReview,
  getAllReviews,
  getReviewById,
  updateReview
};
