const Post = require('../models/Post');

const getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find().populate('author', 'name email');
    res.json({ success: true, posts });
  } catch (err) {
    next(err);
  }
};


const createPost = async (req, res) => {
  try {

    const { title, body } = req.body;
    const post = await Post.create({title, body, author: req.user._id});

    return res.status(201).json({
      success: true,
      post
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

module.exports = { createPost };

const deletePost = async (req, res) => {
  try {

    // Find post
    const post = await Post.findById(req.params.id);

    // Check if post exists
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Authorization check
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden'
      });
    }

    // Delete post
    await post.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Post deleted successfully'
    });

  } catch (err) {

    return res.status(500).json({
      success: false,
      message: err.message
    });

  }
};

module.exports = { getPosts, createPost, deletePost };
