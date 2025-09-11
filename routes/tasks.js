const express = require('express');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');
const router = express.Router();


router.use(authMiddleware);

//CRUD operations for tasks

//create task
router.post('/', async (req, res) =>{
    const {title} = req.body;
   
    try{
        const result = await pool.query('INSERT INTO tasks (user_id, title) VALUES ($1, $2) RETURNING *', [req.user.userId, title]);
        res.status(201).json(result.rows[0]);
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send('TaskCreationError');
    }
});

//get all tasks
router.get('/', async (req, res) =>{
    try{
        const result = await pool.query('SELECT * FROM tasks WHERE user_id = $1', [req.user.userId]);
        res.json(result.rows);
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send('FetchTasksError');
    }
});

//update task
router.put('/:id', async (req, res) =>{
    const {id} = req.params;
    const {title, completed} = req.body;

    try{
       const result = await pool.query('UPDATE tasks SET title=$1, completed=$2 WHERE id=$3 RETURNING *', [title, completed, id]);
       res.json(result.rows[0]);
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send('UpdateTaskError');
    }
});

//delete task
router.delete('/:id', async (req, res) =>{
    const {id} = req.params;

    try{
       await pool.query('DELETE FROM tasks WHERE id=$1', [id]);
       res.json({message: 'TaskDeleted'});
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send('DeleteTaskError');
    }
});

module.exports = router;