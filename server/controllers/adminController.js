// server/controllers/adminController.js
const User = require('../models/User');
const JobApplication = require('../models/JobApplication');

// GET /api/admin/users
// get all registered users — admin only
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        console.error('Get all users error:', error.message);
        res.status(500).json({ message: 'Server error fetching users' });
    }
};

// GET /api/admin/stats
// get platform-wide statistics — admin only
const getPlatformStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({});
        const totalApplications = await JobApplication.countDocuments({});

        // most popular companies across all users
        const popularCompanies = await JobApplication.aggregate([
            { $group: { _id: '$company', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        // applications by status across all users
        const statusBreakdown = await JobApplication.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({
            totalUsers,
            totalApplications,
            popularCompanies,
            statusBreakdown
        });
    } catch (error) {
        console.error('Get platform stats error:', error.message);
        res.status(500).json({ message: 'Server error fetching stats' });
    }
};

// PUT /api/admin/users/:id/promote
// promote a user to admin role
const promoteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // prevent demoting yourself
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Cannot change your own role' });
        }

        user.role = user.role === 'admin' ? 'user' : 'admin';
        await user.save();

        res.json({ message: `User role updated to ${user.role}`, user });
    } catch (error) {
        console.error('Promote user error:', error.message);
        res.status(500).json({ message: 'Server error updating user role' });
    }
};

module.exports = { getAllUsers, getPlatformStats, promoteUser };