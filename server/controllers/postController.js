const Post = require('../models/Post');
const Tag = require('../models/Tag');

const makeSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

const createUniquePostSlug = async (title) => {
  const baseSlug = makeSlug(title) || 'untitled-post';
  let slug = baseSlug;
  let counter = 1;
  while (await Post.findOne({ slug })) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
  return slug;
};

const buildExcerpt = (markdown) => {
  const plainText = markdown
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[#>*_`~\[\]()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plainText.slice(0, 220) + (plainText.length > 220 ? '...' : '');
};

const resolveTags = async (tagInputs = []) => {
  if (!Array.isArray(tagInputs)) return [];
  const tagIds = [];

  for (const rawTag of tagInputs) {
    const cleanName = String(rawTag).trim().toLowerCase();
    if (!cleanName) continue;
    const slug = makeSlug(cleanName);
    if (!slug) continue;

    let tagDoc = await Tag.findOne({ slug });
    if (!tagDoc) {
      tagDoc = await Tag.create({ name: cleanName, slug });
    }
    if (!tagIds.some((id) => id.toString() === tagDoc._id.toString())) {
      tagIds.push(tagDoc._id);
    }
  }

  return tagIds;
};

// @desc    Get all published posts (with optional search & tag filter)
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res, next) => {
  try {
    const { search, tag } = req.query;
    const filter = { status: 'published' };

    if (search && search.trim()) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }

    if (tag && tag.trim()) {
      const tagDoc = await Tag.findOne({ slug: tag.trim().toLowerCase() });
      if (!tagDoc) {
        return res.json([]);
      }
      filter.tags = tagDoc._id;
    }

    const posts = await Post.find(filter)
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single published post by slug
// @route   GET /api/posts/:slug
// @access  Public
const getPostBySlug = async (req, res, next) => {
  try {
    const post = await Post.findOne({
      slug: req.params.slug,
      status: 'published',
    })
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug');

    if (!post) {
      res.status(404);
      throw new Error('Post not found');
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post by ID for editing (owner only)
// @route   GET /api/posts/edit/:id
// @access  Protected (owner)
const getPostByIdForEdit = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('tags', 'name slug');

    if (!post) {
      res.status(404);
      throw new Error('Post not found');
    }

    if (post.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to access this post');
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all posts (drafts & published) for logged-in user
// @route   GET /api/posts/mine
// @access  Protected
const getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id })
      .populate('tags', 'name slug')
      .sort({ updatedAt: -1 });

    res.json(posts);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Protected
const createPost = async (req, res, next) => {
  try {
    const { title, content, tags, coverImage, status } = req.body;

    if (!title || !content) {
      res.status(400);
      throw new Error('Title and content are required');
    }

    const slug = await createUniquePostSlug(title);
    const tagIds = await resolveTags(tags);
    const excerpt = buildExcerpt(content);

    const post = await Post.create({
      title,
      slug,
      content,
      excerpt,
      coverImage: coverImage || '',
      status: status === 'published' ? 'published' : 'draft',
      author: req.user._id,
      tags: tagIds,
    });

    const populatedPost = await Post.findById(post._id)
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug');

    res.status(201).json(populatedPost);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing post
// @route   PUT /api/posts/:id
// @access  Protected (owner)
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      res.status(404);
      throw new Error('Post not found');
    }

    if (post.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to edit this post');
    }

    const { title, content, tags, coverImage, status } = req.body;

    if (title && title.trim() !== post.title) {
      post.title = title.trim();
      post.slug = await createUniquePostSlug(title);
    }

    if (content !== undefined) {
      post.content = content;
      post.excerpt = buildExcerpt(content);
    }

    if (coverImage !== undefined) {
      post.coverImage = coverImage;
    }

    if (status && ['draft', 'published'].includes(status)) {
      post.status = status;
    }

    if (tags !== undefined) {
      post.tags = await resolveTags(tags);
    }

    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug');

    res.json(updatedPost);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Protected (owner)
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      res.status(404);
      throw new Error('Post not found');
    }

    if (post.author.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this post');
    }

    await post.deleteOne();
    res.json({ message: 'Post removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getPostBySlug,
  getPostByIdForEdit,
  getMyPosts,
  createPost,
  updatePost,
  deletePost,
};
