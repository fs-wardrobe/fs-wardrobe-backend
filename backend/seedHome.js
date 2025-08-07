import mongoose from "mongoose";
import dotenv from "dotenv";
import Home from "./models/Home.js";

dotenv.config();

const seedHome = async () => {
  try {
    // ✅ MongoDB connect
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ MongoDB Connected");

    // ✅ Purana data hatao (taaki duplicates na bane)
    await Home.deleteMany();
    console.log("🗑 Old Home Data Deleted");

    // ✅ Naya Home Data
    const homeData = new Home({
      heroText: "Discover Your Style with FS Wardrobe",
      heroImage:
        "https://img.freepik.com/free-photo/men39s-clothes-hanger-generative-ai_169016-29035.jpg",

      // ⭐ Featured Products
      featuredProducts: [
        {
          name: "Classic Blue Shirt",
          price: "₹899",
          image:
            "https://tse1.mm.bing.net/th/id/OIP.3g2vp783gZhm1GPAWy-LGgAAAA?rs=1&pid=ImgDetMain&o=7&rm=3",
        },
        {
          name: "White Linen Shirt",
          price: "₹999",
          image:
            "https://cdnb.lystit.com/photos/238d-2014/01/29/perry-ellis-white-long-sleeve-linen-shirt-product-1-17134672-0-905093725-normal.jpeg",
        },
        {
          name: "Formal Grey Shirt",
          price: "₹1,199",
          image:
            "https://cdn.shopclues.com/images/detailed/89453/131977246_gry_1513257672.jpg",
        },
      ],

      // ✅ Why Choose Us (Features)
      features: [
        {
          icon: "✅",
          title: "Trusted by Thousands",
          desc: "Join over 10,000 happy customers across India.",
        },
        {
          icon: "🧵",
          title: "Premium Quality",
          desc: "Hand-picked fabrics with modern fit and finish.",
        },
        {
          icon: "🚚",
          title: "Fast & Free Delivery",
          desc: "Get your order within 3-5 days, absolutely free.",
        },
        {
          icon: "💬",
          title: "24/7 Support",
          desc: "We’re always here to help you with anything you need.",
        },
      ],

      // ⭐ Testimonials
      testimonials: [
        {
          name: "Rahul Mehra",
          text: "Amazing fabric quality! I ordered 3 shirts and loved them all.",
          rating: 5,
          avatar: "https://randomuser.me/api/portraits/men/65.jpg",
        },
        {
          name: "Amit Sharma",
          text: "Fast delivery and stylish designs. Highly recommend FS Wardrobe.",
          rating: 4,
          avatar: "https://randomuser.me/api/portraits/men/45.jpg",
        },
        {
          name: "Zaid Khan",
          text: "The fit was perfect. I’ll definitely shop again!",
          rating: 5,
          avatar: "https://randomuser.me/api/portraits/men/59.jpg",
        },
        {
          name: "Raj Patel",
          text: "Loved the color variety. Truly premium feel.",
          rating: 4,
          avatar: "https://randomuser.me/api/portraits/men/12.jpg",
        },
        {
          name: "Faizan Ahmed",
          text: "Customer service was very helpful and quick to respond.",
          rating: 5,
          avatar: "https://randomuser.me/api/portraits/men/87.jpg",
        },
      ],
    });

    // ✅ Save to DB
    await homeData.save();
    console.log("✅ Full Home Data Seeded Successfully!");

    process.exit();
  } catch (err) {
    console.error("❌ Error seeding home data:", err);
    process.exit(1);
  }
};

seedHome();
