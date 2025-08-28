import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";

const prisma = new PrismaClient({ errorFormat: "pretty" })

export const getAllOrders = async (request: Request, response: Response) => {
    try {
        /**mendapatkan data request */
        const { search } = request.body

        /**proses untuk mendapatkan order, contains untuk mencari
nama atau nomor meja pelanggan berdasarkan kata kunci */    

        const allOrders = await prisma.order.findMany({
            where: {
                OR: [
                    { customer: { contains: search?.toString() || "" }  },
                    { table_number: { contains: search?.toString() || "" } }

                ]
            },
            orderBy: { createdAt: "desc" }, /**descending order date (Z-A) */
            include: { OrderList: true } /**detail order */
        })
        return response.json({
            status: true,
            data: allOrders,
            message: `Order list has retrieved`
        }).status(200)
    }   catch (error) {
        return response.json({
            status: false,
            message: `There is an error. ${error}`
        }).status(400)
    }
}

export const filter = async (request: Request, response: Response) => {
    try {
        const { category } = request.query
        const filter = await prisma.menu.findMany({
            where: { category: category as any }
        })
        return response.json({
            status: true,
            data: filter,
            message: `Order list has retrieved`
        }).status(200)
    }   catch (error) {
        return response.json({
            status: false,
            message: `There is an error. ${error}`
        }).status(400)
    }
}

export const createOrder = async (request: Request, response: Response) => {
    try {
        const  { customer, table_number, paymentMethod, status, orderLists } = request.body
        const user = request.body.user
        const uuid = uuidv4()

        let total_price = 0
        for (let index = 0; index < orderLists.length; index++) {
            const { menuId } = orderLists[index]
            const detailMenu = await prisma.menu.findFirst({
                where: {
                    id:  menuId

                }
            })
            if (!detailMenu) return response
            .status(200).json({ status: false, message: `Menu with id
                ${menuId} is not found` })
                total_price += (detailMenu.price * orderLists[index].quantity)
        }

        const newOrder = await prisma.order.create({
            data: { uuid, customer, table_number, total_price, paymentMethod, status, userId: user.id }
        })

        for (let index = 0; index < orderLists.length; index++) {
            const uuid = uuidv4()
            const { menuId, quantity, note } = orderLists[index]
            await prisma.orderList.create({
                data: {
                    uuid, orderId: newOrder.idOrder, menuId: Number(menuId),
                    quantity: Number(quantity), note
                }
            })
        }
        return response.json({
            status: true,
            data: newOrder,
            message: `New Order has created`
        }).status(200)
    } catch (error) {
        return response
            .json({
                status: false,
                message: `There is an error. ${error}`
            })
            .status(400)
    } 
}

export const deleteOrder = async (request: Request, response: Response) => {
    try {
        /**mendapatkan id order */
        const { id } = request.params
        
        /**memastikan bahwa data ada */
        const findOrder = await prisma.order.findFirst({ where: { idOrder: 
            Number(id)
         } })
         if  (!findOrder) return response
            .status(200)
            .json({ status: false, message: `Order is not found` })

        /**proses menghapus detail order */
        let deleteOrderList = await prisma.orderList.deleteMany({ where: { 
            orderId: Number(id)
         } })
        
        /**proses menghapus order */
        let  deleteOrder = await prisma.order.delete({ where: { idOrder: Number(id) } })

         return response.json({
            status: true,
            data: deleteOrder,
            message: `Order has deleted`
         }).status(200)
    } catch  (error) {
        return response
            .json({
                status: false,
                message:  `There is an error. ${error}`
            })
            .status(400)
    }

}

export const updateStatusOrder = async (req: Request, res: Response) => {
    try {
        const { id } = req.params // untuk mencari id produk yang akan di ganti data-nya
        const { status } = req.body // untuk mendapatkan request data
        const user = req.body.user

        // mencari data yang tersedia
        const findOrder = await prisma.order.findFirst({ where: { idOrder: Number(id) } })
        if (!findOrder) return res
            .status(200)
            .json({ status: false, message: 'Order is not found' })

        // proses untuk men-update data
        const updateOrder = await prisma.order.update({
            data: {
                status: status || findOrder.status,
                userId: user.id ? user.id : findOrder.userId
            },
            where: { idOrder: Number(id) }
        })

        return res.json({
            status: true,
            data: updateOrder,
            message: 'Update Success'
        }).status(200)
    } catch (error) {
        return res
            .json({
                status: false,
                message: `There is an error ${error}`
            }).status(400)
    }
}