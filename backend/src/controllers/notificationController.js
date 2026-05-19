const Notification = require('../models/Notification');
const Comment = require('../models/Comment');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Notification.countDocuments({ recipient: req.user._id }),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    ]);

    res.json({ success: true, data: { notifications, unreadCount, pagination: { total, page: Number(page) } } });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markRead = async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true }
    );
    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get campaign comments
// @route   GET /api/campaigns/:id/comments
// @access  Public
const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ campaign: req.params.id, isDeleted: false, parentComment: null })
      .populate('author', 'name avatar role')
      .sort({ createdAt: -1 });

    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await Comment.find({ parentComment: comment._id, isDeleted: false })
          .populate('author', 'name avatar role');
        return { ...comment.toJSON(), replies };
      })
    );

    res.json({ success: true, data: { comments: commentsWithReplies } });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment
// @route   POST /api/campaigns/:id/comments
// @access  Private
const addComment = async (req, res, next) => {
  try {
    const comment = await Comment.create({
      campaign: req.params.id,
      author: req.user._id,
      content: req.body.content,
      parentComment: req.body.parentComment || null,
    });

    const populated = await Comment.findById(comment._id).populate('author', 'name avatar role');
    res.status(201).json({ success: true, data: { comment: populated } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete comment
// @route   DELETE /api/campaigns/:campaignId/comments/:commentId
// @access  Comment author or Admin
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found.' });

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    comment.isDeleted = true;
    await comment.save();
    res.json({ success: true, message: 'Comment deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNotifications, markRead, markAllRead, getComments, addComment, deleteComment };
