import express from 'express'
export const routesPatient  = express.Router()

import{CreatePatients,GetAllPatients,GetSinglePatients} from './patientS.controllers.js'


routesPatient.post("/",CreatePatients)
routesPatient.get("/",GetAllPatients)
routesPatient.get("/:id",GetSinglePatients)

