const express = require('express');
const app = express();
const path = require('path'); 
const { handleUserSignUp, handleUserLogin } = require('./controllers/user');
const{restrictToLoggedinUsersOnly}=require('./middlewares/auth');

const { handleGenerateNewShortURL }=require('./controllers/url');

app.use((req, res, next) => {
  res.setHeader("Content-Security-Policy", "default-src 'self'; connect-src *");
  next();
});




const { connectToMongoDB } = require('./connect');
const URL = require('./models/url');  

const staticRoutes = require('./routes/StaticRoutes');
const userRoute=require('./routes/user');

const urlRoute = require('./routes/url');

const port = 8004;
app.set('view engine', 'ejs');
//maine apne index ko btaya ki views kha pr pde h
app.set('views',path.resolve('./views'));

// Middleware postman se post req k liye imp
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

connectToMongoDB('mongodb://127.0.0.1:27017/short-url')
  .then(() => console.log(' Connected to MongoDB'))
  .catch((err) => console.error(' Failed to connect to MongoDB', err));

// Routes

  
// Test route – display all short URLs
// app.get("/test", async (req, res) => {
 
//     const allUrls = await URL.find({});
//     return res.render('home' ,{
//         urls:allUrls,
//     });
// });
  

    // Log data
    // console.log("URLs:", allUrls);

//     return res.status(200).send(`
//       <html>
//         <head>
//           <title>All URLs</title>
//         </head>
//         <body>
//           <h1>Short URLs</h1>
//           <ol>
//             ${allUrls.map(url => `
//               <li>
//                 ${url?.shortId || "NO-ID"} 
//                 - ${url?.redirectURL || "NO-URL"} 
//                 - ${url?.visitHistory?.length || 0}
//               </li>
//             `).join("")}
//           </ol>
//         </body>
//       </html>
//     `);

//   } catch (err) {
//     console.error("TEST ROUTE ERROR:", err);
//     res.showStatus = 500;
//     res.send("Internal Server Error: " + err.message);
//   }
app.use('/',staticRoutes);
app.use('/url',restrictToLoggedinUsersOnly,urlRoute);
app.use('/user',userRoute);



app.get("/:shortId", async (req, res) => {
  try {
    const shortId = req.params.shortId;

    const entry = await URL.findOneAndUpdate(
      { shortId: shortId },
      {
        $push: {
          visitHistory: {
            timestamp: Date.now(),
          },
        },
      },
      { new: true }
    );

    if (!entry) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    res.redirect(entry.redirectURL);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(port, () => {
  console.log(` Server running at http://localhost:${port}`);
});
