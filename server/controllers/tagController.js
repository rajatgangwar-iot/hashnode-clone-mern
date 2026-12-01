const Tag = require('../models/Tag');
const Post = require('../models/Post');

// @desc    Get all tags with published post counts
// @route   GET /api/tags
// @access  Public
const getTags = async (req, res, next) => {
  try {
    const tags = await Tag.find().sort({ name: 1 });
    const publishedPosts = await Post.find({ status: 'published' }).select('tags');

    const countMap = {};
    for (const post of publishedPosts) {
      for (const tagId of post.tags) {
        const key = tagId.toString();
        countMap[key] = (countMap[key] || 0) + 1;
      }
    }

    const result = tags.map((tag) => ({
      _id: tag._id,
      name: tag.name,
      slug: tag.slug,
      postCount: countMap[tag._id.toString()] || 0,
    }));

    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get published posts under a specific tag slug
// @route   GET /api/tags/:slug/posts
// @access  Public
const getPostsByTag = async (req, res, next) => {
  try {
    const tag = await Tag.findOne({ slug: req.params.slug.toLowerCase() });
    if (!tag) {
      res.status(404);
      throw new Error('Tag not found');
    }

    const posts = await Post.find({ tags: tag._id, status: 'published' })
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.json({ tag, posts });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTags, getPostsByTag };
