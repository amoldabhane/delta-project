// const mongoose = require("mongoose");
// const initData = require("./data.js");
// const Listing = require("../models/listing.js");

// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderLust";

// main().then(() =>
// {
//     console.log("connected to db");
// }).catch((err) =>
// {
//     console.log(err);
// });

// async function main()
// {
//     await mongoose.connect(MONGO_URL);
// }

// const initDB = async () => 
// {
//     await Listing.deleteMany({});
//     initData.data = initData.data.map((obj) => ({...obj, owner: "68f0b611f75d82c23746e98c"}));
//     await Listing.insertMany(initData.data);
//     console.log("data was initialized");
// }

// initDB();

const mongoose = require("mongoose");
const Listing = require("../models/listing");
const User = require("../models/user");
const { data } = require("./data.js");
require("dotenv").config();

async function main() {
  await mongoose.connect(process.env.ATLASDB_URL);
  console.log("connected to db");

  const owner = await User.findOne({ username: "admin" }); // 👈 your username

  if (!owner) {
    console.log("❌ User not found! Signup first at localhost:8080/signup");
    mongoose.connection.close();
    return;
  }

  await Listing.deleteMany({});

  const listingsWithGeometry = data.map((listing) => ({
    ...listing,
    owner: owner._id,
    geometry: { type: "Point", coordinates: [0, 0] },
  }));

  const inserted = await Listing.insertMany(listingsWithGeometry);
  console.log(`✅ ${inserted.length} listings seeded! Owner: ${owner.username}`);
  mongoose.connection.close();
}

main().catch(console.error);