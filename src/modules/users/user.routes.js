import express from 'express'
import{signUp,signIn} from './user.controllers.js'
import{checked} from '../../middleWare/CheckEmail.js'
import{verify} from '../../middleWare/verify.js'
import bcrypt from "bcrypt"
export const routeUser= express.Router()

routeUser.post('/signUp',checked,signUp)
routeUser.post('/signIn',signIn)



