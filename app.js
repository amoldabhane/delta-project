if(process.env.NODE_ENV != "production")
{
   require("dotenv").config();
}

const express = require("express");

const app = express();

const path = require("path");

 app.use(express.urlencoded({extended : true}));

const mongoose = require("mongoose");

const methodOverride = require("method-override");
app.use(methodOverride("_method"));

const ejsMate = require("ejs-mate");
app.engine("ejs", ejsMate);

app.use(express.static(path.join(__dirname, "/public")));

const ExpressError = require("./utils/ExpressError.js");

const session = require("express-session");

const MongoStore = require("connect-mongo");

const flash = require("connect-flash");

const passport = require("passport");

const User = require("./models/user.js");

const LocalStrategy = require("passport-local");

const listingRouter = require("./routes/listing.js");

const reviewRouter = require("./routes/review.js");

const userRouter = require("./routes/user.js");


const dbUrl = process.env.ATLASDB_URL;

main().then(() =>
{
    console.log("connected to db");
}).catch((err) =>
{
    console.log(err);
});

async function main()
{
    await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname,"views"));

const store = MongoStore.create(
    {
        mongoUrl: dbUrl,
        crypto: {
          secret: process.env.SECRET,  
        },
        touchAfter: 24 * 3600
    }
);

store.on("error", (err) => 
{
    console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions = {
    store, 
    secret: process.env.SECRET, 
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() +  7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
};

// Add this near the top of your routes in app.js
app.get("/", (req, res) => {
  res.redirect("/listings");   // or res.render("home")
});

// app.get("/", (req, res) =>
// {
//     res.send("hii i am root");
// });



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) =>
{
    res.locals.currUser = req.user || null;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    
    
    next();
});


app.get("/demouser", async (req, res) =>
{
let fakeUser = new User({
    email: "student1@gmail.com",
    username: "sigma-student"
});

  let registeredUser = await User.register(fakeUser, "helloworld");
  res.send(registeredUser);
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);



// app.get("/testListing", async (req,res) =>
// {
//     let sampleListing = new Listing({
//         title: "my new villa",
//         description: "By the beach",
//         price: 1200,
//         location: "Calangute, Goa",
//         country: "India",
//     });

//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send("successful testing");

// });

app.all("/*splat" , (req, res, next) =>
{
    next(new ExpressError(404, "page not found"));
});

app.use((err, req, res, next) =>
{
    let {statusCode = 500 , message = "something went wrong" } = err;
   
    res.status(statusCode).render("error.ejs", {message} );
 //res.status(statusCode).send(message);
});



app.listen(8080, () =>
 {
console.log("server is listening to port 8080");
 });