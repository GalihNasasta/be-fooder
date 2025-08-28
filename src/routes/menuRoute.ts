import express  from "express";
import { getAllMenus, createMenu, updateMenu, deleteMenu } from "../controllers/menuController";
import { verifyAddMenu, verifyEditMenu } from "../middlewares/verifyMenu";
import { verifyRole, verifyToken } from "../middlewares/authorization";
import uploadFile from "../middlewares/menuUpload";
import { filter } from "../controllers/orderController";

const app = express()
app.use(express.json())

app.get('/', [verifyToken, verifyRole(["MANAGER", 'CASHIER'])], getAllMenus)
app.get('/filter', [verifyToken, verifyRole(["MANAGER", 'CASHIER'])], filter)
app.post('/', [verifyToken, verifyRole(["MANAGER"])], [uploadFile.single("picture")], [verifyAddMenu], createMenu)
app.put('/:id', [verifyToken, verifyRole(["MANAGER"])], [uploadFile.single("picture")], [verifyEditMenu], updateMenu)
app.delete('/:id', [verifyToken, verifyRole(["MANAGER"])], deleteMenu)

export default app  