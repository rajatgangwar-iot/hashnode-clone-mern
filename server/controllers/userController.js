const User = require('../models/User');
const Post = require('../models/Post');

// @desc    Get public profile & published posts of a user
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -email');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const posts = await Post.find({ author: user._id, status: 'published' })
      .populate('author', 'name avatarUrl bio')
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.json({ user, posts });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in user's own profile
// @route   PUT /api/users/me
// @access  Protected
const updateMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, bio, avatarUrl } = req.body;

    if (name !== undefined && name.trim()) {
      user.name = name.trim();
    }
    if (bio !== undefined) {
      user.bio = bio.slice(0, 200);
    }
    if (avatarUrl !== undefined) {
      user.avatarUrl = avatarUrl.trim();
    }

    const updated = await user.save();

    res.json({
      user: {
        _id: updated._id,
        name: updated.name,
        email: updated.email,
        bio: updated.bio,
        avatarUrl: updated.avatarUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserProfile, updateMyProfile };
