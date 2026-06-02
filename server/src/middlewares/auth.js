// Middleware to protect non-auth routes
const isAuthenticated = (req, res, next) => {
  // Passport built-in method jo check karta hai ke session valid hai ya nahi
  if (req.isAuthenticated()) {
    return next(); // Agar logged in hai to aage jaane do
  }

  // Agar logged in nahi hai to access block kar do
  return res
    .status(401)
    .json({ message: "Bhai pehle login karo! Unauthorised access." });
};

export default isAuthenticated;
