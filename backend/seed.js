
require("dotenv").config();

const mongoose = require("mongoose");
const Hub = require("./models/Hub");

const hubs = [
  {
    name: "Ahmedabad Central Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: true,
  },
  {
    name: "Surat Delivery Hub",
    city: "Surat",
    pincode: "395003",
    isOperational: true,
  },
  {
    name: "Vadodara Backup Hub",
    city: "Vadodara",
    pincode: "390001",
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const hub of hubs) {
      await Hub.updateOne(
        {
          name: hub.name,
          city: hub.city,
        },
        {
          $set: hub,
        },
        {
          upsert: true,
        }
      );
    }

    console.log("Three sample hubs inserted or updated.");
  } catch (error) {
    console.error("Seed error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedHubs();
