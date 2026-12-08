function getUserProfile(req, res) {
    const { name, email, image } = req.authUser;
    res.set('Cache-Control', 'no-store');
    res.json({
        _id: req.user.id,
        id: req.user.id,
        name,
        email,
        profileImageUrl: image,
    });
}

module.exports = { getUserProfile };
