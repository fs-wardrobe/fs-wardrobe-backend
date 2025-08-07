// controllers/adminController.js
const getAdminProducts = (req, res) => {
  res.status(200).json({
    message: "Welcome, Admin! You have access to all products.",
  });
};

export { getAdminProducts };
