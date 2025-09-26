import prisma from "../config/prisma.js";
import { v2 as cloudinary } from "cloudinary"
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    // secure: true
})


export const createProduct = async (req, res) => {
    const { title, description, price, quantity, categoryId, images = [] } = req.body;
    // if (!images.length<=0){ 
    //     return res.status(400).json({ message: "Product images is required" });
    // }
    if (!title || !price || !categoryId || !description || !quantity || !images) {
        return res.status(400).json({ message: "Name, price, and category ID are required" });
    }
    const checkCategory = await prisma.category.findFirst({
        where: { id: Number(categoryId) },
    });
    if (!checkCategory) {
        return res.status(400).json({ message: "Category not found" });
    }

    try {
        const product = await prisma.product.create({
            data: {
                title: title,
                description: description,
                quantity: parseInt(quantity),
                price: parseFloat(price),
                categoryId: parseInt(categoryId),
                images: {
                    create: images.map((item) => ({
                        asset_id: item.asset_id,
                        public_id: item.public_id,
                        url: item.url,
                        secure_url: item.secure_url

                    })),
                }, 
            },
        });
        // console.log("Product created:", product)
        return res.status(201).json({
            message: "Product created successfully",
            product,
        });
    } catch (error) {
        console.error("Error creating product:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}
// Get all products with pagination
export const getAllProducts = async (req, res) => {
    try {
        const { count } = req.params
        // const takeCount = count ? parseInt(count, 10) : 10;
        // console.log(count)
        const products = await prisma.product.findMany({
            take: parseInt(count),
            orderBy: {
                createdAt: "desc",
            },
            include: {
                category: true,
                images: true,
            },
        });

        return res.status(200).json({ message: "Products fetched successfully", data: products });
    } catch (error) {
        console.error("Error fetching products:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}
// Get product by ID
export const getProductById = async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ message: "Product ID is required" });
    }

    try {
        const product = await prisma.product.findFirst({
            where: { id: Number(id) },
            include: {
                category: true,
                images: true,
            },
        });

        if (!product) {
            return res.status(404).json({ 
                message: "Product not found" ,
                data:product
            });
        }

        return res.status(200).json({message: "Product fetched successfully",data: product});
    } catch (error) {
        console.error("Error fetching product:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}
// Update product
export const updateProduct = async (req, res) => {
    const { id } = req.params;
    const { title, description, price, quantity, categoryId, images } = req.body;

    if (!id || !title || !price || !categoryId || !description || !images || !quantity) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const product = await prisma.product.update({
            where: { id: Number(id) },
            data: {
                title,
                description,
                price: parseFloat(price),
                quantity: parseInt(quantity),
                categoryId: parseInt(categoryId),
                images: {
                    create: images.map((item) => ({
                        asset_id: item.asset_id,
                        public_id: item.public_id,
                        url: item.url,
                        secure_url: item.secure_url
                    })),
                },
            },
        });

        return res.status(200).json({
            message: "Product updated successfully",
            product,
        });
    } catch (error) {
        console.error("Error updating product:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}
// Delete product
export const deleteProduct = async (req, res) => {
    const { id } = req.params;

    if (!id) {
        return res.status(400).json({ message: "Product ID is required" });
    }

    try {
        const product = await prisma.product.findFirst({
            where: { id: Number(id) },
            include: {
                images: true, // Include images to delete them later
            },
        });
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        // Delete associated images
        const deletedImage = product.images
            .map((image) =>
                new Promise((resolve, reject) => {
                    // ลบจาก cloud
                    cloudinary.uploader.destroy(image.public_id, (error, result) => {
                        if (error) reject(error)
                        else resolve(result)
                    })
                })
            )
        await Promise.all(deletedImage);
        // Delete the product
        await prisma.product.delete({ where: { id: Number(id) } });

        return res.status(200).json({
            message: "Product deleted successfully",
            product,
        });
    } catch (error) {
        console.error("Error deleting product:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}
// Get products by various filters
export const getBy = async (req, res) => {
    try {
        // code
        const { sort, order, limit } = req.body
        // console.log(sort, order, limit)
        const products = await prisma.product.findMany({
            take: limit,
            orderBy: { [sort]: order },
            include: {
                category: true,
                images: true
            }
        })
        return res.status(200).json({message: "Search success",products: products})
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}
// Search products with filters
const handlerQuery = async (req, res, query) => {
    try {
        //code
        const products = await prisma.product.findMany({
            where: {
                title: {
                    contains: query,
                }
            },
            include: {
                category: true,
                images: true
            }

        })
        return res.status(200).json({message: "Search success",data: products})
    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Search Error" })
    }
}
// Handle price range filtering
const handlePrice = async (req, res, priceRange) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                price: {
                    gte: priceRange[0],
                    lte: priceRange[1]
                }
            },
            include: {
                category: true,
                images: true
            }
        })
       return res.status(200).json({message: "Search success",data: products})
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error ' })
    }
}
// Handle category filtering
const handleCategory = async (req, res, categoryId) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                categoryId: {
                    in: categoryId.map((id) => Number(id))
                }
            },
            include: {
                category: true,
                images: true
            }
        })
       return res.status(200).json({message: "Search success",data: products})
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Server Error ' })
    }
}

// Search filters combining query, category, and price
export const searchFilters = async (req, res) => {
    try {
        // code
        const { query, category, price } = req.body

        if (query) {
            await handlerQuery(req, res, query)
        }
        if (category) {
            await handleCategory(req, res, category)
        }
        if (price) {
            await handlePrice(req, res, price)
        }

        // res.send('Hello searchFilters Product')
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: "Server error" })
    }
}

// Cloudinary configuration for image upload

export const createImages = async (req, res) => {
  try {
        //code
        // console.log(req.body)
        const result = await cloudinary.uploader.upload(req.body.images, {
            public_id: `Choua-${Date.now()}`,
            resource_type: 'auto',
            folder: 'Ecom2025'
        })
        res.send(result)
    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Server Error" })
    }
};



// Remove image from Cloudinary
export const removeImage = async (req, res) => {
    try {
        //code
        const { public_id } = req.body
        // console.log(public_id)
        cloudinary.uploader.destroy(public_id, (result) => {
            res.send('Remove Image Success!!!')
        })

    } catch (err) {
        //err
        console.log(err)
        res.status(500).json({ message: "Server Error" })
    }
}