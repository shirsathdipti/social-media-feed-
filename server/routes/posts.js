const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  createPost,
  getPosts,
  getPost,
  deletePost,
  likePost,
  addComment
} = require('../controllers/postController');

router.get('/', auth, getPosts);
router.post('/', auth, createPost);
router.get('/:id', auth, getPost);
router.delete('/:id', auth, deletePost);
router.put('/:id/like', auth, likePost);
router.post('/:id/comment', auth, addComment);

module.exports = router;