import express from "express";
import Home from "../models/Home.js";

const router = express.Router();

/**
 * ✅ GET Home Page Data
 */
router.get("/", async (req, res) => {
  try {
    let homeData = await Home.findOne();

    // Agar DB me kuch nahi hai, ek default document create karo
    if (!homeData) {
      homeData = new Home({
        heroText: "Discover Your Style with FS Wardrobe",
        heroImage:
          "https://img.freepik.com/free-photo/men39s-clothes-hanger-generative-ai_169016-29035.jpg",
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
      });

      await homeData.save(); // ✅ Pehli baar ke liye DB me save
    }

    res.json(homeData);
  } catch (err) {
    console.error("❌ Error fetching home data:", err);
    res.status(500).json({ error: "Server error while fetching home data" });
  }
});

/**
 * ✅ PUT Home Page Data (Hero + Featured Products update karega)
 */
router.put("/", async (req, res) => {
  try {
    const { heroText, heroImage, featuredProducts } = req.body;

    let homeData = await Home.findOne();

    if (!homeData) {
      // Agar data nahi hai to naya record create karo
      homeData = new Home({
        heroText,
        heroImage,
        featuredProducts,
      });
    } else {
      // ✅ Existing document update karo
      homeData.heroText = heroText;
      homeData.heroImage = heroImage;
      homeData.featuredProducts = featuredProducts;
    }

    await homeData.save();
    res.json({ message: "✅ Home page updated successfully!", homeData });
  } catch (err) {
    console.error("❌ Error updating home data:", err);
    res.status(500).json({ error: "Server error while updating home data" });
  }
});

export default router;
