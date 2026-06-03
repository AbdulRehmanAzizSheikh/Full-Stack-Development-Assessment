// 3. LOGOUT USER
const logoutUser = (req, res) => {
    req.logOut((err) => {
        if (err) {
            console.error(err);
            return res
                .status(500)
                .json({ message: "Logout karte waqt server error aya." });
        }

        res.status(200).json({
            message: "Logout successful! Phir milenge bhai! 👋",
        });
    });
};

export default logoutUser;
