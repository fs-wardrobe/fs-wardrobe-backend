import mongoose from "mongoose";

const HomeSchema = new mongoose.Schema({
heroText: String,
heroImage: String,
heroTitle: String,
heroSubtitle: String,
  featuredProducts: [
    {
      name: String,
      price: String,
      image: String,
    }
  ],
  features: [
    {
      icon: String,
      title: String,
      desc: String,
    }
  ],
  testimonials: [
    {
      name: String,
      text: String,
      rating: Number,
      avatar: String,
    }
  ]
});

export default mongoose.model("Home", HomeSchema);
