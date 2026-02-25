import jwt from 'jsonwebtoken';
import dotenv from  'dotenv';

dotenv.config();

export const protect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if(!authHeader) {
        return res.status(401).json({message: 'No token provided'});
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(token, process.env.JWT_SECRET_KEY, (err, user) => {
        if(err) {
            return res.status(403).json({message: 'Invalid token'});
        }
        req.user = user;
        next();
    })
};