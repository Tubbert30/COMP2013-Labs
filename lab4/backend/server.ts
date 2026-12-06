//imports
import express, { response, type Express } from "express";
import mongoose from "mongoose";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import "dotenv/config";
import User from "./models/user";

//main variables
const server: Express = express();
const port: number = 3000;
const { MONGO_URI, JWT_SECRET } = process.env;

//middleware
server.use(express.urlencoded({ extended: true }));
server.use(express.json);
server.use(cors());

//if either strings are not found in .env throw an error
if (!MONGO_URI || !JWT_SECRET) {
  throw new Error("Mongo URI or JWT is not found in .env");
}

//connect to a DB and start server
mongoose
  .connect(MONGO_URI)
  .then(() =>
    server.listen(port, () =>
      console.log(`Connect to DB\nServer is listening on port ${port}`),
    ),
  )
  .catch((error) => console.log(error));

//routes
//GET root route will redirect to /users

server.get("/", (request, response) => {
  response.redirect("/users");
});

//GET users route
server.get("/users", async (request, response) => {
  try {
    const users = await User.find();
    response.status(200).send(users);
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

//POST register route to create new users
server.post("/register", async (request, response) => {
  const { username, password } = request.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword });
    response.status(200).send({ message: `User ${username} is created` });
    await newUser.save();
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return response.status(409).send({ message: "Username already exists" });
    }
  }
});

//post login route to authenticate by finding their username
//then comparing their hashPassword with the password they entered to login
server.post("/login", async (request, response) => {
    const { username, password } = request.body;
    try{
        //first we check if the username exists on the db
        const loginUser = await User.findOne({ username });
        if(!loginUser){
            return response
                .status(400)
                .send({ message: "Incorrect username or password"});
        }
        //if the user exists, see if the password matches the password on db
        const matchPassword = await bcrypt.compare(password, loginUser.password)
        if(!matchPassword){
            return response
                .status(400)
                .send({ message: "Incorrect username or password"});
        }
        //user is authenicated, create a unqiue jwt token to confirm the authencity of the user
        const jwtToken = jwt.sign({ id: loginUser._id, username }, JWT_SECRET, {
            expiresIn: "1h",
        })
        return response
            .status(200)
            .send({ message: "User is Authenicated", token: jwtToken})
    } catch (error){
            console.log(error);
            response.status(500).send(error);
        }
});
