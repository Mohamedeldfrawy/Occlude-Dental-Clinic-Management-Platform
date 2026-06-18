import mongoose from "mongoose"
 export const db= ()=>{

mongoose.connect('mongodb://127.0.0.1:27017/clinic ').then(()=>{

console.log('db connect success ')

  }).catch(()=>{

console.log('you have error in db ')


  })



 } 