import { NextFunction, Request, Response } from "express";
import Joi from "joi";

/**schema untuk detail list order */
const orderListSchema = Joi.object({
    menuId: Joi.number().required(),
    quantity:  Joi.number().required(),
    note:  Joi.string().optional()
})

/**membuat schema saat menambahkan data order yang baru */
const addDataSchema = Joi.object({
    customer:  Joi.string().required(),
    table_number: Joi.number().min(0).required(),
    payment_method: Joi.string().valid("CASH", "QRIS").uppercase().required(),
    status: Joi.string().valid("NEW", "PAID", "DONE").uppercase().required(),
    userId: Joi.number().optional(),
    orderLists: Joi.array().items(orderListSchema).min(1).required(),
    user: Joi.optional()
})

/**implementasi schema untuk menambahkan data orderlist */
export const verifyAddOrder = (request: Request, response: Response, next: NextFunction) => {
    /**validasi request body serta error jika ada */
    const { error } = addDataSchema.validate(request.body, { abortEarly: false })

    if (error) {
        /**pemberian respon jika ada error */
        return response.status(400).json({
            status: false,
            message: error.details.map(it => it.message).join()
        })
    }
    return next()
}

/**membuat schema edit data order */
const editDataSchema = Joi.object({
    status: Joi.string().valid("NEW", "PAID", "DONE").uppercase().required(),
    user: Joi.optional()
})

/**implementasi edit schema */
export const verifyEditStatus = (request: Request, response: Response, next: NextFunction) => {
    /**validasi request body serta error jika ada */
    const { error } = editDataSchema.validate(request.body, { abortEarly: false })
 
 
    if (error) {
        /**respon jika terdapat error */
        return response.status(400).json({
            status: false,
            message: error.details.map(it => it.message).join()
        })
    }
    return next()
 }