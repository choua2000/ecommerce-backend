import prisma from "../config/prisma.js";

export const createCategory = async (req, res) => {
    const { name } = req.body;

    if (!name) {
        return res.status(400).json({ message: "ກະລຸນາປ້ອນຊື່ປະເພດສີນຄ້າ" });
    }
    // Check if category already exists
    const existingCategory = await prisma.category.findFirst({
        where: { name },
    });
    if (existingCategory) {
        return res.status(400).json({ message: ` ${name} ມີຢູ່ແລ້ວ` });
    }
    try {
        const category = await prisma.category.create({
            data: { name },
        });
        
        return res.status(201).json({
            message: "Category created successfully",
            category,
        });
    } catch (error) {
        console.error("Error creating category:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export const getAllCategories = async (req, res) => {
    try {
        const categories = await prisma.category.findMany();
        return res.status(200).json({message: "Categories fetched successfully", categories});
    } catch (error) {
        console.error("Error fetching categories:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}

export const deleteCategory = async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ message: "Category ID is required" });
    }

    try {
        const category = await prisma.category.delete({
            where: { id: Number(id) },
        });

        return res.status(200).json({
            message: "Category deleted successfully",
            category,
        });
    } catch (error) {
        console.error("Error deleting category:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}