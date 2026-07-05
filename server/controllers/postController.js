const Post = require('../models/Post');

// Create Post
exports.createPost = async (req, res) => {
  try {
    const post = await Post.create({
      content: req.body.content,
      image: req.body.image || '',
      author: req.user._id
    });
    const populatedPost = await Post.findById(post._id).populate('author', 'name profilePic');
    res.status(201).json({ success: true, post: populatedPost });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Posts (Feed)
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'name profilePic')
      .populate('comments.user', 'name profilePic')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: posts.length, posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Post
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name profilePic')
      .populate('comments.user', 'name profilePic');
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.json({ success: true, post });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Post
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    await post.deleteOne();
    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Like/Unlike Post
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const isLiked = post.likes.includes(req.user._id);

    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ success: true, likes: post.likes.length, isLiked: !isLiked });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add Comment
exports.addComment = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.comments.push({
      user: req.user._id,
      text: req.body.text
    });

    await post.save();
    const updatedPost = await Post.findById(post._id)
      .populate('author', 'name profilePic')
      .populate('comments.user', 'name profilePic');

    res.json({ success: true, post: updatedPost });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};