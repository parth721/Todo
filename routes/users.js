import express from 'express';
import pool from '../db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const SECRET = "supersecretkey";
const router = express.Router();

// register new user
router.post('/register', async (req, res) =>{
    const {username, password} = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query('INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *', [username, hashedPassword]);
        const { password: _pwd, ...safeUser } = result.rows[0];
        res.status(201).json(safeUser);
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
            return res.status(401).send('InvalidCredentials');
        }

        const user = result.rows[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if(!validPassword) return res.status(401).send('InvalidCredentials');

        const token = jwt.sign(
            {userId : user.id, username : user.username},
            SECRET,
            {expiresIn: '1h'}
        );

        res.json({message: 'Login successful', token});
    } catch (err) {
        console.error(err.message);
        res.status(500).send('LoginError');
    }
});

export default router;
