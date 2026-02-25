import express from "express";
import dotenv from "dotenv";
import userRoute from "./routes/userRoute.js";
import projectPostRoute from "./routes/projectPostRoute.js";
import applicationRoute from "./routes/applicationRoute.js";
import lostfoundRoute from "./routes/lostfoundRoute.js";

dotenv.config();

const app = express();
app.use(express.json());

app.use('/api/', userRoute);
app.use('/api/', projectPostRoute);
app.use('/api/', applicationRoute);
app.use('/api/', lostfoundRoute);

app.listen(process.env.PORT || 3000, () => {
    console.log(`Server running on http://localhost:${process.env.PORT || 3000}`);
});