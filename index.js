const express = require('express');
const pool = require('./db');
const userRouter = require('./routes/users');
const taskRouter = require('./routes/tasks');
    
const app = express();
const PORT = 3000; 

//Middleware to parse JSON bodies
app.use(express.json());

//Mount routers
app.use('/users', userRouter);
app.use('/tasks', taskRouter);

// //Test route
// app.get('/', (req, res) =>{
//     res.send('Hello from Todo!');
// });

// app.get('/todos', async (req, res) =>{
//     try {
//         const result = await pool.query('SELECT NOW()');
//         res.json(result.rows);
//     }
//     catch (err) {
//         console.error(err.message);
//         res.status(500).send('DB-Server Error');
//     }
// });

//Start the server
app.listen(PORT,() =>{
    console.log(`Server is listening on port ${PORT}`);
});

