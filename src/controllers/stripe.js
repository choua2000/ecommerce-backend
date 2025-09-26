import prisma from"../config/prisma.js";
import Stripe from"stripe";
import dotenv from'dotenv';
dotenv.config();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
export const createPaymentIntent = async (req, res) => {
  try {
    const cart = await prisma.cart.findFirst({
      where: {
        orderedById: req.user.id,
      },
      
    });
    // console.log("Cart:", cart);
    // console.log("User ID:", req.user?.id);
    if (!cart) {
      return res.status(404).json({ message: "Cart not found for this user" });
    }
    const amountTHB = cart.cartTotal * 100;

    // Create a PaymentIntent with the order amount and currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountTHB,
      currency: "thb",
      automatic_payment_methods: {
        enabled: true,
      },
    });
    
    return res.status(200).json({
      clientSecret: paymentIntent.client_secret,
    });

    

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};