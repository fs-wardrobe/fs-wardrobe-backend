import mongoose from "mongoose";

const HomeSchema = new mongoose.Schema({
<<<<<<< HEAD
  heroText: { type: String, default: "Discover Your Style with FS Wardrobe" },
  heroImage: {
    type: String,
    default:
      "https://img.freepik.com/free-photo/men39s-clothes-hanger-generative-ai_169016-29035.jpg",
  },
  featuredProducts: [
    {
      name: { type: String, default: "" },
      price: { type: String, default: "" },
      image: { type: String, default: "" },
    },
  ],
=======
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
>>>>>>> 4074dcf (Initial commit)
});

export default mongoose.model("Home", HomeSchema);
