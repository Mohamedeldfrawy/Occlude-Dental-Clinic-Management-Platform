import express from 'express'
import {StudentModel} from '../../db/models/user.model.js'

export const checked = async (req,res,next)=>{


const data= await StudentModel.findOne( {email:req.body.email})
if (data) return  res.status(409).json({ message: "Email already exists" })

    

next()

}