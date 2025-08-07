import mongoose from "mongoose";

const HomeSchema = new mongoose.Schema({
  heroText: { type: String, default: "Discover Your Style with FS Wardrobe" },
  heroImage: {
    type: String,
    default:
      "https://img.freepik.com/free-photo/men39s-clothes-hanger-generative-ai_169016-29035.jpg",
  },
  heroTitle: { type: String, default: "" },
  heroSubtitle: { type: String, default: "" },

  featuredProducts: [
    {
      name: { type: String, default: "" },
      price: { type: String, default: "" },
      image: { type: String, default: "" },
    },
  ],

  features: [
    {
      icon: { type: String, default: "" },
      title: { type: String, default: "" },
      desc: { type: String, default: "" },
    },
  ],

  testimonials: [
    {
      name: { type: String, default: "" },
      text: { type: String, default: "" },
      rating: { type: Number, default: 5 },
      avatar: { type: String, default: "" },
    },
  ],
});

export default mongoose.model("Home", HomeSchema);
