import express from 'express'
import jwt from 'jsonwebtoken'
export const verify= (req,res,next)=>{
let token=req.headers.token;
    jwt.verify(token,"userSign",(error,decoded)=>{

 if (error) return res.status(400).json({
    message: "error",
    error
})


req.user=decoded;
next()

    })



}