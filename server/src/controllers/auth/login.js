import passport from "passport";

// 2. LOGIN USER (PassportJS ke sath)
const loginUser = (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Server me koi masla aya hai." });
    }

    // Agar authentication fail hui (Ghalat email/password)
    if (!user) {
      return res
        .status(400)
        .json({ message: info.message || "Login fail ho gaya." });
    }

    // Passport ka built-in logIn method jo session generate karega aur connect-pg-simple me save karega
    req.logIn(user, (err) => {
      if (err) {
        console.error(err);
        return res
          .status(500)
          .json({ message: "Session banane me masla aya." });
      }

      return res.status(200).json({
        message: "Login kamyab raha! 🎉",
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
        },
      });
    });
  })(req, res, next);
};

export default loginUser;
