const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(authRoutes);

app.listen(5000, () => {
    console.log("Server Running On Port 5000");
});