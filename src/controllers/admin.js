import prisma from "../config/prisma.js";

export const changeOrderStatus = async (req, res) => {
    const { orderId, orderStatus } = req.body;

    if (!orderId || !orderStatus) {
        return res.status(400).json({ message: "Order ID and status are required" });
    }

    try {
        const order = await prisma.order.update({
            where: { id: Number(orderId) },
            data: { orderStatus: orderStatus },
        });

        return res.status(200).json({
            message: "Order status updated successfully",
            order:order,
        });
    } catch (error) {
        console.error("Error updating order status:", error);
        return res.status(500).json({ message: "Internal server error", error });
    }
}
export const getOrderAdmin = async (req, res) => {
    try {
        const orders = await prisma.order.findMany({
            include: {
                products:{
                    include: {
                        product: true, // Include product details
                    },
                },
                orderedBy:{
                    select: {
                        id: true,
                        email: true,
                        address: true,
                    },
                }
            },
        });

        return res.status(200).json({ message: "Orders fetched successfully", orders:orders});
    } catch (error) {
        console.error("Error fetching orders:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
}