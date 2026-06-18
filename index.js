import  express  from 'express'
import {db} from './db/dbConnect.js'
 import cors from 'cors'

const app = express()
const port = 3000

 app.use(cors())
app.use(express.json())
db()

import {routesPatient} from "./src/modules/patients/patients.routes.js"
import {routeUser} from "./src/modules/users/user.routes.js"

 app.use('/',routeUser)
 app.use('/Patients',routesPatient)
app.get("/",(req,res)=>{
app.get("/profile", async (req, res) => {
    try {
        const user = await Student.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Server Error"
        });
    }
});    
})
app.listen(port, () => console.log(`Example app listening on port ${port}!`))
console.log("connect")

