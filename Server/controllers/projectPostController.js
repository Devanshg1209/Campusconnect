import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getProjectController = async (req, res) => {
    const {skills, status} = req.query;
    const filters = {};

    filters.status = status || 'open';

    if(skills)  {
        const skillsArray = skills.split(',');
        filters.skillsRequired = {
            hasSome: skillsArray
        };
    }

    try {
        const projects = await prisma.projectPost.findMany({
            where: filters
        });
        return res.status(200).json(projects);
    }
    catch (error) {
        return res.status(500).json({message: "Internal server error"});
    }
};

export const postProjectController = async (req, res) => {
    const userId = req.user.userId;
    const {title, description, skillsRequired, maxMembers} =req.body;

    if(!title || !description || !skillsRequired || !maxMembers) {
        return res.status(400).json({message: "All fields (title, description, skillRequired, maxMembers) are required."});
    }

    try {
        const newProject = await prisma.projectPost.create({
            data: {
                title, 
                description,
                skillsRequired, 
                maxMembers,
                postedById: userId
            }
        });
        return res.status(201).json({message: "Project posted successfully", project: newProject});
    } catch (error) {
        return res.status(500).json({message: "Internal server error"});
    }
}

export const projectPageController = async (req, res) => {
    const projectId = parseInt(req.params.id);
    try{
        const project = await prisma.projectPost.findUnique({
            where: {id: projectId},
            include: {
                postedBy: {
                select: {name: true, avatar: true, bio: true, skills:true}
               }
            }
        });

        if(!project) {
            return res.status(404).json({message: "Project not found"});
        }

        return res.status(200).json(project);
    } catch(error)  {
        console.error(error);
        return res.status(500).json({message: "Internal server error"});
    }
};

export const updateProjectController = async (req, res) => {
    const projectId = parseInt(req.params.id);
    const body = req.body;
    const userId = req.user.userId;

    try {
        const project = await prisma.projectPost.findUnique({
            where: {id: projectId}
        });

        if(!project) {
            return res.status(404).json({message: "Project not found"});
        }

        if(project.postedById !== userId)  {
            return res.status(403).json({message: "You are not authorized to update this project"});
        }

        const updatedProject = await prisma.projectPost.update({
            where: {id: projectId}, 
            data: body
        });

        return res.status(200).json({message: "Project updated successfully", project: updatedProject});
    } catch(error)  {
        return res.status(500).json({message: "Internal server error"});
    }
}

export const deleteProjectController = async (req, res) => {
    const projectId = parseInt(req.params.id);
    const userId = req.user.userId;

    try{
        const project = await prisma.projectPost.findUnique({
               where: {id: projectId},
        });

        if(!project)    {
            return res.status(404).json({message: "Project not found"});
        }
        
        if(project.postedById !== userId)   {
            return res.status(403).json({message: "You are not authorized to delete this project"});
        }

        await prisma.projectPost.delete({
            where: {id:projectId}
        })
        return res.status(204).send();
    }   catch (error)   {
        return res.status(500).json({message: "Internal server error"});
    }
};