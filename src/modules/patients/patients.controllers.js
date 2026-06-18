
import {PatientModel} from '../../../db/models/patients.model.js'

  

const CreatePatients=async(req,res)=>{


try{

    const data =  await PatientModel.create(req.body)
      

    
    res.status(201).json({
        message: "success",
        data
    })



}catch(error){

   res.status(404).json({ message: " can not created  Patient" ,error })


}



}
const GetAllPatients =async(req,res)=>{


    try{
        
        const data = await PatientModel.find()
       
        
       if (data.length!=0){
            
           return   res.status(200).json({ message: "success" ,data})
        }
 res.status(404).json({ message: "Patient not found"  })



    }catch(error){

   res.status(404).json({ message: "Patient not found" ,error })


    }


    
}
const GetSinglePatients=async(req,res)=>{
    
try{
    
    const data=await PatientModel.findById(req.params.id)
    console.log(data)

 if (data!=null){
            
           return   res.status(200).json({ message: "success" ,data})
        }
 res.status(404).json({ message: "Patient not found"  })


}catch(error){

res.status(404).json({ message: "Patient not found" ,error })
}


}


export{

CreatePatients,
GetAllPatients,
GetSinglePatients


}