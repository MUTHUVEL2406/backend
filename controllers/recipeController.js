const asyncHandler = require('express-async-handler');
const Recipe = require('../models/Recipe');

// @desc    Get all recipes
// @route   GET /api/recipes
// @access  Public
const getRecipes = asyncHandler(async (req, res) => {
    const recipes = await Recipe.find({});
    res.json(recipes);
});

// @desc    Get single recipe
// @route   GET /api/recipes/:id
// @access  Public
const getRecipe = asyncHandler(async (req, res) => {
    const recipe = await Recipe.findById(req.params.id).populate('user', 'name');
    if (recipe) {
        res.json(recipe);
    } else {
        res.status(404);
        throw new Error('Recipe not found');
    }
});

// @desc    Create a recipe
// @route   POST /api/recipes
// @access  Private
const createRecipe = asyncHandler(async (req, res) => {
    if (!req.body.title || !req.body.instructions || !req.body.ingredients) {
        res.status(400);
        throw new Error('Please add all required fields');
    }

    const recipe = await Recipe.create({
        user: req.user.id,
        title: req.body.title,
        description: req.body.description,
        ingredients: req.body.ingredients.split(','), // Assuming comma-separated string from frontend or array handling
        instructions: req.body.instructions,
        image: req.file ? req.file.path : '',
        category: req.body.category
    });

    res.status(201).json(recipe);
});

// @desc    Update a recipe
// @route   PUT /api/recipes/:id
// @access  Private
const updateRecipe = asyncHandler(async (req, res) => {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
        res.status(404);
        throw new Error('Recipe not found');
    }

    if (recipe.user.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    const updatedRecipe = await Recipe.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.json(updatedRecipe);
});

// @desc    Delete a recipe
// @route   DELETE /api/recipes/:id
// @access  Private
const deleteRecipe = asyncHandler(async (req, res) => {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
        res.status(404);
        throw new Error('Recipe not found');
    }

    if (recipe.user.toString() !== req.user.id) {
        res.status(401);
        throw new Error('User not authorized');
    }

    await recipe.deleteOne();

    res.json({ id: req.params.id });
});

// @desc    Like a recipe
// @route   PUT /api/recipes/:id/like
// @access  Private
const likeRecipe = asyncHandler(async (req, res) => {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
        res.status(404);
        throw new Error('Recipe not found');
    }

    // Check if the recipe has already been liked
    if (recipe.likes.some(like => like.toString() === req.user.id)) {
        // remove like
        recipe.likes = recipe.likes.filter(like => like.toString() !== req.user.id);
    } else {
        // add like
        recipe.likes.unshift(req.user.id);
    }

    await recipe.save();

    res.json(recipe.likes);
});

// @desc    Add comment to recipe
// @route   POST /api/recipes/:id/comment
// @access  Private
const commentRecipe = asyncHandler(async (req, res) => {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
        res.status(404);
        throw new Error('Recipe not found');
    }

    const newComment = {
        user: req.user.id,
        text: req.body.text,
        name: req.user.name,
    };

    recipe.comments.unshift(newComment);

    await recipe.save();

    res.json(recipe.comments);
});

module.exports = {
    getRecipes,
    getRecipe,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    likeRecipe,
    commentRecipe,
};
