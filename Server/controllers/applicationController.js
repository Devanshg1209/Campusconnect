import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const applyApplicationController = async (req, res) => {
    const projectId = parseInt(req.params.id);
    const userId = req.user.userId;
    const { coverLetter } = req.body;

    if (isNaN(projectId)) {
        return res.status(400).json({ message: "Invalid project ID" });
    }

    try {
        const application = await prisma.application.create({
            data: { coverLetter, applicantId: userId, projectPostId: projectId },
        });

        return res.status(201).json({ message: "Application submitted successfully", application });
    } catch (error) {
        if (error instanceof prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return res.status(409).json({ message: "You have already applied to this project" });
        }
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getAllApplicationsController = async (req, res) => {
    const projectId = parseInt(req.params.id);
    const userId = req.user.userId;

    try {
        const project = await prisma.projectPost.findUnique({
            where: { id: projectId },
        });

        if(!project) {
            return res.status(404).json({message: "Project not found"});
        }

        if (project.postedById !== userId) {
            return res.status(403).json({message:"You are not authorized to view applications for this project"});
        }
        const applications = await prisma.application.findMany({
            where: { projectPostId: projectId },
            include: {
                applicant: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                        bio: true,
                        skills: true,
                    },
                },
            },
        });
        return res.status(200).json({ applications });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const updateApplicationStatusController = async (req, res) => {
    const applicationId = parseInt(req.params.id);
    const userId = req.user.userId;
    const { status } = req.body;

    if (isNaN(applicationId)) {
        return res.status(400).json({ message: "Invalid application ID." });
    }

    const validStatuses = ["accepted", "rejected"];
    if(!status || !validStatuses.includes(status)) {
        return res.status(400).json({message: "Invalid status. Must be 'accepted' or 'rejected'."});
    }

    try{
        const application = await prisma.application.findUnique({
            where: {id: applicationId},
            include: {
                projectPost: {
                    select: {postedById: true}
                }
            }
        });

        if(!application) {
            return res.status(404).json({message: "Application not found"});
        }

        if(application.projectPost.postedById !== userId) {
            return res.status(403).json({message: "You are not authorized to update this application status"});
        }

        const updatedApplication = await prisma.application.update({
            where: {id: applicationId},
            data: {status}
        });
        return res.status(200).json({message: "Application status updated successfully", application: updatedApplication});
    }   catch(error)  {     
        console.error(error);
        return res.status(500).json({message: "Internal server error"});
    }
};

export const withdrawApplicationController = async (req, res) => {
    const applicationId = parseInt(req.params.id);
    const userId = req.user.userId;

    try {
        const application = await prisma.application.findUnique({
            where: { id: applicationId }
        });

        if (!application) {
            return res.status(404).json({ message: "Application not found" });
        }

        if (application.applicantId !== userId) {
            return res.status(403).json({ message: "You are not authorized to withdraw this application." });
        }

        await prisma.application.delete({
            where: { id: applicationId }
        });

        return res.status(204).send();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
