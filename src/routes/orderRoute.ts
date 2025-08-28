import express from "express";
import { getAllOrders, createOrder, deleteOrder, updateStatusOrder } from "../controllers/orderController";
import { verifyAddOrder, verifyEditStatus } from "../middlewares/orderValidation";
import { verifyRole, verifyToken } from "../middlewares/authorization";

const app = express()
app.use(express.json())

app.get('/', [verifyToken, verifyRole(["CASHIER", "ADMIN"])], getAllOrders)
app.post('/', [verifyToken, verifyRole(["CASHIER"]), verifyAddOrder], createOrder)
app.put('/:id', [verifyToken, verifyRole(["CASHIER"]), verifyEditStatus], updateStatusOrder)
app.delete('/:id', [verifyToken, verifyRole(["CASHIER"])], deleteOrder)

export default app