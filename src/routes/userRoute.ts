import express  from "express";
import { getAllUsers, createUser, updateUser, deleteUser, changeProPic, authentication, getProfile } from "../controllers/userController";
import { verifyAuthentication, verifyAddUser, verifyEditUser } from "../middlewares/userValidation";
import uploadFile from "../middlewares/userUpload";
import { verifyRole, verifyToken } from "../middlewares/authorization";

const app = express()
app.use(express.json())

app.get('/',[verifyToken, verifyRole(["MANAGER"])], getAllUsers)
app.get('/profile', verifyToken, getProfile)
app.post('/create', [verifyToken, verifyRole(["MANAGER"]), uploadFile.single("picture"), verifyAddUser], createUser)
app.post('/login', [verifyAuthentication], authentication)
app.put('/:id', [verifyToken, verifyRole(["MANAGER"]), uploadFile.single("picture"), verifyEditUser], updateUser)
app.put('/pp/:id', [verifyToken, verifyRole(["MANAGER"]), uploadFile.single("picture")], changeProPic)
app.delete('/:id', [verifyToken, verifyRole(["MANAGER"])], deleteUser)

export default app