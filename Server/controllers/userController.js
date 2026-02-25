import { PrismaClient } from "@prisma/client";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma  = new PrismaClient();

export const signupController = async (req, res) => {
    const {email, name, password, role} = req.body;

     if (!email || !name || !password || !role) {
        return res.status(400).json({ message: "All fields (email, name, password, role) are required." });
    }
    try {
        const existingUser = await prisma.user.findUnique({
            where: {email}
        });
        if(existingUser) {
            return res.status(409).json({message: "User already exists"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                email, 
                name, 
                password: hashedPassword, 
                role
            }
        });

        return res.status(201).json({message: "User created successfully"});
    } catch (error) {
        return res.status(500).json({message: "Internal server error"});
    }
};

export const loginController = async (req, res)=> {
    const { email, password } = req.body;
    if(!email || !password) {
        return res.status(400).json({message: "Email and password are required"});
    }
    try {
        const user = await prisma.user.findUnique({
            where: {email}
        });
        if(!user)   {
            return res.status(401).json({message: "Invalid email or password"});
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid) {
            return res.status(401).json({message: "Invalid email or password"});
        }
        
        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            process.env.JWT_SECRET_KEY,
            {expiresIn: '1h'}
        );
        res.status(200).json({message: "Login successful", token});
    }   catch(error) {
        return res.status(500).json({message: "Internal server error"});
    }
};

export const seeUserController = async (req, res) => {
    const userId = req.user.userId;
    try {
        const userProfile = await prisma.user.findUnique({
            where: {id: userId},
            select: {id: true, email: true, name: true, role: true, bio: true, avatar: true, skills: true}
        });
        return res.status(200).json({userProfile});
    } catch (error) {
        return res.status(500).json({message: "Internal server error"});
    }
};

export const updateUserController = async (req, res) => {
    const userId = req.user.userId;
    try{
        const userProfile = await prisma.user.update({
        where: {id: userId},
        data: req.body
        });
        return res.json({message: "Profile updated successfully", userProfile});
    }   catch(error)    {
        return res.status(500).json({message: "Internal server error"});
    }
};