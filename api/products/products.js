const express = require('express');
const Product = require('../models/product');
const mongoose = require('mongoose');

const router = express.Router();

router.get('/', async (req, res, next) => { //using async here
    try {
        const result = await Product.find().select('name price _id');
        const response = {
            count: result.length,
            products: result.map(el => {
                return {
                    name: el.name,
                    price: el.price,
                    _id: el._id,
                    request: {
                        type: 'GET',
                        url: 'http://localhost:3000/products/' + el._id
                    }
                };
            })
        }
        res.status(200).json(response);
        // result will be empty array in case there is nothing in database

    } catch(err) {
        const result = err;
        console.log(result);
        res.status(500).json({
            error: result
        });
    }
});
router.post('/', (req, res, next) => {
    // mongoose object :DD
    const product = new Product({
        _id: new mongoose.Types.ObjectId(),
        name: req.body.name,
        price: req.body.price
    })
    // handling promise
    product.save().then(result => {
        console.log(result);

        res.status(201).json({
            message: "Created product successfully",
            createdProduct: {
                name: result.name,
                price: result.price, 
                _id: result._id,
                request: {
                    type: 'GET',
                    url: "http://localhost:3000/products/" + result._id
                }
            }
        });

    }).catch(err=> {
        console.log(err);

        res.status(500).json({
            error: err
        });

    })
});

router.get('/:productId', (req, res, next) => {
    const id = req.params.productId;
    Product.findById(id).select('name price _id')
    .exec() // telling mongoose to execute the query before performing further operations
    .then(doc => {
        console.log(doc);
        if (doc) {
            res.status(200).json({
                product: doc,
                request: {
                    type: 'GET',
                    description: 'Get all products',
                    url: 'http://localhost:3000/products',
                }
            });
        } else {
            res.status(404).json({message: 'No valid entry found with provided ID'});
        }
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({error: err});
    })
});
// alternatively, make the function async and use await before product.findById()

router.delete('/:productId', (req, res, next) => {
    const id = req.params.productId;
    Product.findByIdAndDelete(id)
    .exec()
    .then(result => {
        res.status(204).json({
            message: 'Product deleted',
            request: {
                type: 'POST',
                url: 'http://localhost:3000/products',
                body: { name: 'String', price: 'Number' }
            }
        });
    })
    .catch(err => {
        console.log(err);
        res.status(500).json({
            error: err
        });
    });
});

router.patch('/:productId', async (req, res, next) => {
    const updateOps = {};

    for (const ops of req.body) {
        updateOps[ops.propName] = ops.value;
    }
    try {
        const result = await Product.findByIdAndUpdate(
            req.params.productId,
            { $set: updateOps}, 
            { new: true }
        );
        if (result) {
            res.status(200).json({
                message: 'Product updated',
                request: {
                    type: 'GET',
                    url: 'http://localhost:3000/products/' + req.params.productId
                }
            });
        } else {
            res.status(404).json({message: "Product not found"});
        }
    } catch (err) {
        console.log(err);
        res.status(500).json({
            error: err
        });
    }
});

module.exports = router;