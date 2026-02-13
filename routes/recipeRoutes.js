const express = require('express');
const router = express.Router();
const {
    getRecipes,
    getRecipe,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    likeRecipe,
    commentRecipe,
} = require('../controllers/recipeController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/').get(getRecipes).post(protect, upload.single('image'), createRecipe);
router.route('/:id').get(getRecipe).put(protect, updateRecipe).delete(protect, deleteRecipe);
router.route('/:id/like').put(protect, likeRecipe);
router.route('/:id/comment').post(protect, commentRecipe);

module.exports = router;
