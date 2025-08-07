import mongoose from "mongoose";

const HomeSchema = new mongoose.Schema({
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
});

export default mongoose.model("Home", HomeSchema);
