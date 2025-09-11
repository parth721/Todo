const express = require('express');
const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const SECRET = "supersecretkey";
const router = express.Router();

//register new user
router.post('/register', async (req, res) =>{
    const {username, password} = req.body;

    try {
        //hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query('INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *', [username, hashedPassword]);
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
        const result = await pool.query('SELECT * FROM users WHERE username=$1', [username]);

        if(result.rows.length === 0) {
            res.status(401).send('InvalidCredentials');
        } else {
            const user = result.rows[0];
            const validPassword = await bcrypt.compare(password, user.password);
            if(!validPassword) res.status(401).send('Invalid Password');
            else{
                const token = jwt.sign(
                    {userId : user.id, username : user.username},
                    SECRET,
                    {expiresIn: '1h'}
                );

                res.json({message: 'Login successful', token});
            }
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('LoginError');
    }
});

module.exports = router;