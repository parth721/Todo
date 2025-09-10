const express = require('express');
const pool = require('../db');
const router = express.Router();

//register new user
router.post('/register', async (req, res) =>{
    const {username, password} = req.body;

    try {
        const result = await pool.query('INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *', [username, password]);
        res.status(201).json(result.rows[0]);
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send('RegistrationError');
    }
});

router.post('/login', async (req, res) =>{
    const {username, password} = req.body;

    try {
        const result = await pool.query('SELECT * FROM users WHERE username=$1 AND password=$2', [username, password]);

        if(result.rows.length > 0) {
            res.json({message: 'LoginSuccessful', user: result.rows[0]});
        } else {
            res.status(401).send('InvalidCredentials');
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('LoginError');
    }
});

module.exports = router;