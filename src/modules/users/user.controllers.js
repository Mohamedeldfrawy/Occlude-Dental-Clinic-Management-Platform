
import bcrypt from "bcrypt"
import {StudentModel} from '../../../db/models/user.model.js'

import jwt from 'jsonwebtoken'
export const signUp= async(req,res)=>{

  try{


let password= req.body.password
let confirm = req.body.confirmPassword
const { confirmPassword, ...data } = req.body

if (password===confirm) {
data.password = await bcrypt.hashSync(data.password,10)
 await StudentModel.create(data)
  res.status(201).json({
       message: "success",
     
   })
   return
  }
  
res.status(400).send("password is not match")


  }catch(error){

res.status(500).json({
    message: "Error while creating user",
    error
  });

  }


}



export const signIn= async(req,res)=>{


  const data= await StudentModel.findOne({email:req.body.email})



   if (data && bcrypt.compareSync(req.body.password,data.password)) {

jwt.sign({id:data._id,name:data.fullName,email:data.email ,role:data.role},"userSign",(error,token)=>{
  console.log(data)
  res.json({ message: "success ... token"  , token})

})


   }else{

res.status(409).json({ message: "Email and password  is not correct " })


}


 


}



  

