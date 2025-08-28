import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";
import { BASE_URL, SECRET } from "../global";
import md5 from "md5" // untuk enkripsi password
import fs from "fs"
import { sign } from "jsonwebtoken"; // sign untuk mendapatkan token jsonWebToken

const prisma = new PrismaClient({ errorFormat: "pretty" })

export const getAllUsers = async (request: Request, response: Response) => {
    try {
        const { search } = request.query
        const allUsers = await prisma.user.findMany({
            where: { name: { contains: search?.toString() || "" } }
        })

        return response.json({
            status: true,
            data: allUsers,
            message: "Users retrieved successfully"
        })
            .status(200)
    } catch (error) {
        return response.json({
            status: false,
            message: `There is an error. ${error}`
        })
            .status(400)
    }
}

export const getProfile = async (req: Request, res: Response) => {
    try {
        const user = req.body.user
        const getProfile = await prisma.user.findFirst({
            where: {
                id: user.id
            }
        })

        return res.json({
            status: true,
            data: getProfile,
            message: `User berhasil ditampilkan+`
        }).status(200)

    } catch (error) {
        return res.json({
            status: true,
            message: `Terjadi sebuah kesalahan ${error}`
        }).status(400)
    }
}

export const getUserById = async (request: Request, response: Response) => {
    try {
        const { id } = request.body.user

        if (!id) {
            return response
                .json({
                    status: false,
                    message: `User Not Found`
                })
                .status(400)
        }

        const allUser = await prisma.user.findFirst({
            where: { id: Number(id) }
        })

        return response.json({
            status: true,
            data: allUser,
            message: `user has retrieved`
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

export const createUser = async (request: Request, response: Response) => {
    try {
        const { name, email, password, role } = request.body
        const uuid = uuidv4()

        let filename = ""
        if (request.file) filename = request.file.filename

        const newUser = await prisma.user.create({
            data: { uuid, name, email, password: md5(password), role, profile_picture: filename }
        })

        return response.json({
            status: true,
            data: newUser,
            message: `New user has created`
        }).status(200)
    } catch (error) {
        return response
            .json({
                status: false,
                message: `There is an error. ${error}`
            }).status(400)
    }
}

export const updateUser = async (request: Request, response: Response) => {
    try {
        const { id } = request.params
        const { name, email, password, role } = request.body

        const findUser = await prisma.user.findFirst({ where: { id: Number(id) } })
        if (!findUser) return response
            .status(200)
            .json({ status: false, message: "User is not found" })

        let filename = findUser.profile_picture
        if (request.file) {
            /** update filename dari foto yang sudah diupload */
            filename = request.file.filename
            /** Mengecek foto lama yang ada di folder */
            let path = `${BASE_URL}/../public/profile_picture/${findUser.profile_picture}`
            let exist = fs.existsSync(path)
            /** menghapus foto lama jika ada reupload file baru */
            if (exist && findUser.profile_picture !== ``) fs.unlinkSync(path)
        }

        const updateUser = await prisma.user.update({
            data: {
                name: name || findUser.name,
                email: email || findUser.email,
                password: password ? md5(password) : findUser.password,
                role: role || findUser.role,
                profile_picture: filename
            },
            where: { id: Number(id) }
        })

        return response.json({
            status: true,
            data: updateUser,
            message: "User updated successfully"
        }).status(200)
    } catch (error) {
        return response.json({
            status: false,
            message: `There is an error WOI. ${error}`
        }).status(400)
    }
}

export const changeProPic = async (request: Request, response: Response) => {
    try {
        const { id } = request.params

        const findUser = await prisma.user.findFirst({ where: { id: Number(id) } })
        if (!findUser) return response
            .status(200)
            .json({ status: false, message: 'User is not found' })

        let filename = findUser.profile_picture
        if (request.file) {
            filename = request.file.filename
            let path = `${BASE_URL}/../public/profile_picture/${findUser.profile_picture}`
            let exist = fs.existsSync(path)
            if (exist && findUser.profile_picture !== ``) fs.unlinkSync(path)
        }

        const updateProPic = await prisma.user.update({
            data: { profile_picture: filename },
            where: { id: Number(id) }
        })

        return response.json({
            status: true,
            data: updateProPic,
            message: "User deleted successfully"
        }).status(200)

    } catch (error) {
        return response.json({
            status: false,
            message: `There is an error. ${error}`
        }).status(400)
    }
}

export const deleteUser = async (request: Request, response: Response) => {
    try {
        const { id } = request.params

        const findUser = await prisma.user.findFirst({ where: { id: Number(id) } })
        if (!findUser) return response
            .status(200)
            .json({ status: false, message: 'User is not found' })

        let path = `${BASE_URL}/../public/profile_picture/${findUser.profile_picture}`
        let exist = fs.existsSync(path)

        if (exist && findUser.profile_picture !== ``) fs.unlinkSync(path)

        const deleteUser = await prisma.user.delete({
            where: { id: Number(id) }
        })

        return response.json({
            status: true,
            data: deleteUser,
            message: "User deleted successfully"
        }).status(200)

    } catch (error) {
        return response.json({
            status: false,
            message: `There is an error. ${error}`
        }).status(400)
    }

}

export const authentication = async (request: Request, response: Response) => {
    try {
        const { email, password } = request.body

        const findUser = await prisma.user.findFirst({
            where: { email, password: md5(password) }
        })
        if (!findUser) return response
            .status(200)
            .json({
                status: false,
                logged: false,
                message: 'Email or password is invalid'
            })

        let data = {
            id: findUser.id,
            name: findUser.name,
            email: findUser.email,
            role: findUser.role
        }

        let payload = JSON.stringify(data)

        let token = sign(payload, SECRET || "token")

        return response
            .status(200)
            .json({ status: true, logged: true, data, message: "Login Success", token })
    } catch (error) {
        return response.json({
            status: false,
            message: `There is an error. ${error}`
        })
            .status(400)
    }
}