import express from "express"
import usersModel from "./models/user.js";
import mongoose from "mongoose";
 import bcrypt from "bcryptjs";
 import jwt from "jsonwebtoken";
 


const PORT = 3000;

const app = express()
app.use(express.json())



const URI = "mongodb+srv://Admin:Admin@cluster0.llw2nhy.mongodb.net/"
mongoose.connect(URI)
.then(() => console.log("db connected"))
.catch((error) => console.log("db error", error))





//  signup

app.post("/signup", async(req, res) => {
    try {
        const firstName = req.body.firstName
        const lastName = req.body.lastName
        const email = req.body.email
        const password = req.body.password


        if (!firstName) {
            return res.json({
                message: "first name is required!"
            })
        }

        if (!lastName) {
            return res.json({
                message: "last name is required!"
            })
        }
        if (!email) {
            return res.json({
                message: "email is required!"
            })
        }
        if (!password) {
            return res.json({
                message: "password is required!"
            })
        }

     const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
     const isValid = emailRegex.test(email.toLowerCase()); //  
     console.log(isValid)
     if(!isValid){
        return res.json({
            message: "invalid email",
            status: false
        })
     }
      
     const checkEmail = await usersModel.findOne({email})
     if(checkEmail){
        return res.json({
            message: "email address already exist"
        })
     }

     
     const passwordHash = await bcrypt.hash(password, 12)
     console.log(passwordHash)

     const user = await usersModel.create({
        firstName,
        lastName,
        email,
        password: passwordHash
     })


     res.json({
        message: "signup done",
        status: true

     })
           

    } catch (error) {
        res.json({
            message: error.message
        })

    }




})




// login 

app.post("/login", async(req, res) =>{
     try {
    
       const {email, password} = req.body

      
        if (!email) {
            return res.json({
                message: "email is required!"
            })
        }
        if (!password) {
            return res.json({
                message: "password is required!"
            })
        }

     const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
     const isValid = emailRegex.test(email.toLowerCase()); //  
     console.log(isValid)
     if(!isValid){
        return res.json({
            message: "invalid email",
            status: false
        })
     }
      
     const checkEmail = await usersModel.findOne({email})
     if(!checkEmail){
        return res.json({
            message: "invalid email or password"
        })
     }

     
     const comparePass= await bcrypt.compare(password,  checkEmail.password)
     console.log(comparePass, "compare")

     if(!comparePass){
      return res.json({
        message: "invalid password or email"
      })
     }

     const user = await usersModel.create({
         
        email,
        password: comparePass
     })

    
      const Token =  jwt.sign({
        id: usersModel._id,
        email

      },

      "secret_key",

      {expiresIn:  "5m"}
    )

    console.log(Token)



     res.json({
        message: "login done",
        status: true

     })
           

    } catch (error) {
        res.json({
            message: error.message
        })

    }




})
 


app.listen(PORT, console.log(`server running on http://localhost:${PORT}`))