require("dotenv").config();

const mongoose = require("mongoose");
const Hub = require("./models/Hub");

const hubs = [
  { name: "Ahmedabad Central Hub", city: "Ahmedabad", pincode: "380001", isOperational: true },
  { name: "Surat East Hub", city: "Surat", pincode: "395001", isOperational: true },
  { name: "Vadodara West Hub", city: "Vadodara", pincode: "390001", isOperational: false }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Hub.deleteMany({});
    await Hub.insertMany(hubs);
    console.log("Seeded 3 SwiftParcel hubs");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();
