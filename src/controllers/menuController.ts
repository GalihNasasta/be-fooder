// wajib import jika pakai ts

import { Request, Response } from "express" // import dari express
import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid"; 
import { BASE_URL } from "../global";
import fs from "fs"

const prisma = new PrismaClient({ errorFormat: "pretty" })

// menampilkan semua data menu

export const getAllMenus = async (request: Request, response: Response) => {
    try {
        const { search } = request.query
        const allMenus = await prisma.menu.findMany({
            where: { name: { contains: search?.toString() || "" } }  // operator or digunakan untuk memilih salah satu dari input
        })

        // output
        return response.json({
            status: true,
            data: allMenus,
            message: "Menus has retrieved"
        })
        .status(200)
    } catch (error) {
        return response
            .json({
                status: false,
                message: `There is an error. ${error}`
            })
            .status(400)
    }
}

export const createMenu = async (request: Request, response: Response) => {
    try {
        // untuk mendapatkan data request (data telah dikirim dari request)
        const { name, price,category, description } = request.body
        const uuid = uuidv4()

        // variabel filename untuk mendapatkan file
        let filename = ""
        if (request.file) filename = request.file.filename /**Mendapatkan nama dari file yang sudah di up */

        // proses unutk menyimpan menu baru
        const newMenu = await prisma.menu.create({
            data: { uuid, name, price: Number(price), category, description, picture: filename }
        })
                // data    harga dan stok harus diubah menjadi number agar tidak menjadi string

        return response.json({
            status: true,
            data: newMenu,
            message: "Menu berhasil ditambahkan"
        })
        .status(200)
    } catch (error) {
        return response
            .json({
                status: false,
                message: `There is an error. ${error}`
            })
            .status(400)
    }
}

export const updateMenu = async (request: Request, response: Response) => {
    try {
        const { id } = request.params // untuk mencari id produk yang akan di ganti data-nya
        const { name, price, category, description } = request.body // untuk mendapatkan request data

        // mencari data yang tersedia
        const findMenu = await prisma.menu.findFirst({ where: { id: Number(id) } })
        if (!findMenu) return response
            .status(200)
            .json({ status: false, message: 'Menu is not found' })
            
        /** Membuat default value filename dari data yang disimpan*/
        let filename = findMenu.picture
        if (request.file) {
            /** update filename dari foto yang sudah diupload */
            filename = request.file.filename
            /** Mengecek foto lama yang ada di folder */
            let path = `${BASE_URL}/../public/menu_picture/${findMenu.picture}`
            let exist = fs.existsSync(path)
            /** menghapus foto lama jika ada reupload file baru */
            if(exist && findMenu.picture !== ``) fs.unlinkSync(path)
        }

        // proses untuk men-update data
        const updateMenu = await prisma.menu.update({
            data: {
                name: name || findMenu.name,
                price: price ? Number(price) : findMenu.price,
                category: category || findMenu.category,
                description: description || findMenu.description,
                picture: filename
            },
            where: { id: Number(id) }
        })

        return response.json({
            status: true,
            data: updateMenu,
            message: 'Berhasil Memperbarui'
        }).status(200)
    } catch (error) {
        return response
            .json({
                status: false,
                message: `There is an error ${error}`
            }).status(400)
    }
}

export  const deleteMenu = async (request: Request, response: Response) => {
    try {
        const { id } = request.params // untuk mencari id produk yang akan di hapus

        const findMenu = await prisma.menu.findFirst({ where: { id: Number(id) }})
        if  (!findMenu) return response
            .status(200)
            .json({ status: false, message: 'Menu is not found' })

        /** Mengecek foto lama yang ada di folder */
        let path = `${BASE_URL}/../public/menu_picture/${findMenu.picture}`
        let exist = fs.existsSync(path)
        /** menghapus foto lama jika ada reupload file baru */
        if(exist && findMenu.picture !== ``) fs.unlinkSync(path)

        const  deleteMenu = await prisma.menu.delete({
            where: { id: Number(id) }
        })
        return  response.json({
            status: true,
            data: deleteMenu,
            message: 'Menu has deleted'
        }).status(200)
    }  catch (error) {
        return response
            .json({
                status: false,
                message: `There is an error ${error}`
            })
            .status(400)
    }    

}
