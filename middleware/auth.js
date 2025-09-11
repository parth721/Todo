// auth.js
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET;

function authMiddleware(req, res, next){
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if(!token) return res.status(401).send('Access denied');
    
    console.log('Received token :', token); //debug point

    try{
        const payload = jwt.verify(token, SECRET);
        req.user = payload;
        next();
    }catch (err){
        console.error(err.message);
        res.status(403).send('Invalid token');
    }
}

export default authMiddleware;