const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// CREATE a new student (Requires Token)
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { firstName, lastName, program, grade } = req.body;
        
        const newStudent = new Student({
            firstName,
            lastName,
            program,
            grade,
            createdBy: req.user.id // This ties the student to the current user
        });

        const savedStudent = await newStudent.save();
        res.status(201).json(savedStudent);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// READ all students 
// LOGIC: If Admin, return everything. If User, return only their own.
router.get('/', authMiddleware, async (req, res) => {
    try {
        let query = {};
        
        // Check if the user is NOT an admin
        // We look at req.user.role because you put it in the JWT payload
        if (req.user.role !== 'admin') {
            query = { createdBy: req.user.id };
        }
        
        // If query is {}, find() returns everything in the collection
        const students = await Student.find(query);
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE a student (Requires Token)
router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const updatedStudent = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true } 
        );
        res.json(updatedStudent);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE a student (Requires Token & Admin Role)
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        await Student.findByIdAndDelete(req.params.id);
        res.json({ message: "Student deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;