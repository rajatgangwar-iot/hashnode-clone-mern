const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPostBySlug,
  getPostByIdForEdit,
  getMyPosts,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/postController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getPosts);
router.get('/mine', protect, getMyPosts);
router.get('/edit/:id', protect, getPostByIdForEdit);
router.get('/:slug', getPostBySlug);
router.post('/', protect, createPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
