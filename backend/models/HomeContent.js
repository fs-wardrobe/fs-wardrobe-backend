const mongoose = require("mongoose");

const HomeContentSchema = new mongoose.Schema({
  heroImage: String,
  heroTitle: String,
  heroSubtitle: String,
  featuredProducts: [
    { name: String, price: String, image: String }
  ],
  features: [
    { icon: String, title: String, desc: String }
  ],
  testimonials: [
    { name: String, text: String, rating: Number, avatar: String }
  ]
});

module.exports = mongoose.model("HomeContent", HomeContentSchema);
