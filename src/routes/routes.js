import express from 'express';

const router = express.Router();
import { register, login, currentUser } from '../controllers/auth.js';
import {
    getUsers,
    changeStatus,
    changeRole,
    userCart,
    getUserCart,
    emptyCart,
    saveAddress,
    saveOrder,
    getOrder,
    deleteUser
} from '../controllers/user.js';
import { authCheck, adminCheck } from '../middleware/authCheck.js';
import { changeOrderStatus, getOrderAdmin } from '../controllers/admin.js';
import {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    getBy,
    searchFilters,
    createImages,
    removeImage
} from '../controllers/product.js';
import { createCategory, getAllCategories, deleteCategory } from '../controllers/category.js';

import { createPaymentIntent } from '../controllers/stripe.js';

// ====== User Routes ======
router.get('/users',authCheck,adminCheck, getUsers);
router.put('/change_status',authCheck,adminCheck,changeStatus);
router.put('/change_role',authCheck,adminCheck, changeRole);
router.post('/user/user_cart', authCheck, userCart);
router.get('/user/get_user_cart', authCheck, getUserCart);
router.delete('/user/empty_cart', authCheck, emptyCart);
router.post('/save_address', authCheck, saveAddress);
router.post('/save_order', authCheck, saveOrder);
router.get('/get_order', authCheck, getOrder);
router.delete('/delete/:id', deleteUser);

//====== Auth Routes ======

router.post('/register', register);
router.post('/login', login);
router.post('/current_user', authCheck, currentUser);
router.post('/current_admin', authCheck, adminCheck, currentUser);


// ======Admin Routes ======    

router.get('/admin/orders', authCheck, getOrderAdmin);
router.put('/admin/change-order-status', authCheck, changeOrderStatus);


// ====== Product Routes ======
router.post('/create_product', createProduct);
router.get('/get_all_products/:count', getAllProducts);
router.get('/get_product/:id', getProductById);
router.put('/update_product/:id', updateProduct);
router.delete('/delete_product/:id', deleteProduct);
router.post('/get_by', getBy);
router.post('/search_filters', searchFilters);
router.post('/create_images', authCheck,adminCheck, createImages);
router.post('/remove_image', authCheck,adminCheck, removeImage);

//============Category Routes ============
router.post('/create_category',authCheck,adminCheck, createCategory);
router.get('/get_all_categories', getAllCategories);
router.delete('/delete_category/:id',authCheck,adminCheck, deleteCategory);

router.post('/payment-stripe', authCheck, createPaymentIntent);

export default router;