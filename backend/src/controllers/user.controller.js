const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'dev_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

exports.firebaseAuth = async (req, res, next) => {
  try {
    const { firebaseUid, email, name, photoUrl } = req.body;
    if (!firebaseUid || !email) {
      return res.status(400).json({ success: false, message: 'Firebase UID and email are required.' });
    }

    let user = await User.findOne({ 
      $or: [{ firebaseUid }, { email }]
    });

    if (user) {
      // Update existing user with latest Firebase info
      if (!user.firebaseUid) user.firebaseUid = firebaseUid;
      if (!user.photoUrl && photoUrl) user.photoUrl = photoUrl;
      if (!user.authProvider || user.authProvider === 'local') user.authProvider = 'firebase';
      await user.save();
    } else {
      // Create new user
      user = await User.create({
        firebaseUid,
        email,
        name: name || email.split('@')[0],
        photoUrl: photoUrl || '',
        authProvider: 'firebase',
      });
    }

    const token = signToken(user._id);

    res.json({
      success: true,
      token,
      data: { id: user._id, name: user.name, email: user.email, role: user.role, photoUrl: user.photoUrl },
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};
