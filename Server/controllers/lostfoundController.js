import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const postLostFoundController = async (req, res) => {
    const {title, description, imageUrl, type} = req.body;
    const userId = req.user.userId;

    if(!title || !description || !type) {
        return res.status(400).json({message: "Title, description, and type are required."});
    }

    try {
        const newLostFound = await prisma.lostItem.create({
            data: {
                title,
                description,
                imageUrl,
                type,
                reporterId: userId,
            }
        });
        return res.status(201).json({message: "Lost/Found item reported successfully", lostFoundItem: newLostFound});
    }   catch (error) { 
        return res.status(500).json({message: "Internal server error"});    
    }
};

export const getAllLostFoundController = async (req, res) => {
    const {type} = req.query;
    const filter = {};
    if(type) {
        filter.type = type;
    }
    try {
        const items = await prisma.lostItem.findMany({
            where: {
                status: 'active',
                ...filter
            }
        });
        return res.status(200).json(items);
    }   catch (error) {
        return res.status(500).json({message: "Internal server error"});
    }
};

export const lostfoundDetailController = async (req, res) => {
    const lostFoundId = parseInt(req.params.id);

    if (isNaN(lostFoundId)) {
        return res.status(400).json({ message: "Invalid item ID." });
    }

    try{
        const item = await prisma.lostItem.findUnique({
            where: {id: lostFoundId},
            include:{
                reporter: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true
                    }
                }
            }
        });

        if (!item) {
            return res.status(404).json({ message: "Item not found." });
        }

        return res.status(200).json(item);
    }   catch (error)
    {
        return res.status(500).json({message: "Internal server error"});
    }
};

export const updateLostFoundController = async (req, res) => {
    const itemId = parse(req.params.id);
    const userId = req.user.userId;
    const body = req.body;

    if (isNaN(itemId)) {
        return res.status(400).json({ message: "Invalid item ID." });
    }

    try{
        const item = await prisma.lostItem.findUnique({
            where: {id: itemId}
        })

        if (!item) {
            return res.status(404).json({ message: "Item not found." });
        }

        if(item.reporterId !== userId)
            return res.status(403).json({message: "You are not authorized to update the item details"});

        const updateItem = await prisma.lostFoundItem.update({
            where: {id:itemId},
            data: body
        });
        return res.status(200).json({message: "Item details updated", updateItem});
    }   catch(error)    {
        return res.status(500).json({message: "Internal Server Error"});
    }
};

export const resolveLostFoundController = async (req, res) => {
    const itemId = parseInt(req.params.id);
    const userId = req.user.userId;

    if (isNaN(itemId)) {
        return res.status(400).json({ message: "Invalid item ID." });
    }

    try {
        const item = await prisma.lostItem.findUnique({
            where: { id: itemId }
        });

        if (!item) {
            return res.status(404).json({ message: "Item not found." });
        }

        if (item.reporterId !== userId) {
            return res.status(403).json({ message: "You are not authorized to resolve this item." });
        }
        
        const resolvedItem = await prisma.lostItem.update({
            where: { id: itemId },
            data: { status: "resolved" }
        });

        return res.status(200).json({ message: "Item marked as resolved successfully.", resolvedItem });
    } catch (error) {
        console.error("Error resolving item:", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

export const deleteLostFoundController = async (req, res) => {
    const itemId = parseInt(req.params.id);
    const userId = req.user.userId;
    const userRole = req.user.role; 

    if (isNaN(itemId)) {
        return res.status(400).json({ message: "Invalid item ID." });
    }

    try {
        const item = await prisma.lostItem.findUnique({
            where: { id: itemId }
        });

        if (!item) {
            return res.status(404).json({ message: "Item not found." });
        }

        if (item.reporterId !== userId && userRole !== 'admin') {
            return res.status(403).json({ message: "You are not authorized to delete this item." });
        }

        await prisma.lostItem.delete({
            where: { id: itemId }
        });

        return res.status(204).send();
    } catch (error) {
        console.error("Error deleting item:", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};
