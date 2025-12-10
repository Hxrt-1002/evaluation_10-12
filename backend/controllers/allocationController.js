const { pool } = require('../db/connection')

// GET all allocations
exports.getAllAllocations = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                ea.*,
                e1.period as evaluationPeriod,
                e1.evaluationYear,
                e2.name as evaluatorName,
                e2.email as evaluatorEmail,
                e3.name as evaluateeName,
                e3.email as evaluateeEmail
              FROM EvaluationAllocation ea
              LEFT JOIN Evaluation e1 ON ea.evaluationId = e1.id
              LEFT JOIN Employee e2 ON ea.evaluatorId = e2.id
              LEFT JOIN Employee e3 ON ea.evaluateeId = e3.id
              ORDER BY ea.id`,
        );

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Error Fetching Allocations:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// GET allocation by ID
exports.getAllocationById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT 
        ea.*,
        ev.period, ev.evaluationYear, ev.startDate, ev.endDate,
        e2.name as evaluatorName,
        e2.email as evaluatorEmail,
        e3.name as evaluateeName,
        e3.email as evaluateeEmail
       FROM EvaluationAllocation ea
       LEFT JOIN Evaluation ev ON ea.evaluationId = ev.id
       LEFT JOIN Employee e2 ON ea.evaluatorId = e2.id
       LEFT JOIN Employee e3 ON ea.evaluateeId = e3.id
       WHERE ea.id = ?`,
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Allocation not found'
      });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error fetching allocation:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// CREATE allocation
exports.createAllocation = async (req, res) => {
    try {
        const { evaluationId, evaluatorId, evaluateeId, evaluationComment } = req.body;

        if (!evaluationId || !evaluatorId || !evaluateeId) {
            return res.status(400).json({
                success: false,
                error: 'Evaluation ID, Evaluator ID and Evaluatee ID are required'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO EvaluationAllocation (evaluationId, evaluatorId, evaluateeId, evaluationComment)
            VALUES (?, ?, ?, ?)`,
            [evaluationId, evaluatorId, evaluateeId, evaluationComment]
        );

        res.status(201).json({
            success: true,
            data: {
                id: result.insertId,
                evaluationId,
                evaluatorId,
                evaluateeId,
                evaluationComment
            }
        });
    } catch (error) {
        console.error('Error Creating Allocation:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// UPDATE allocation
exports.updateAllocation = async (req, res) => {
    try {
        const { id } = req.params;
        const { evaluationComment } = req.body;

        const [result] = await pool.query(
            'UPDATE EvaluationAllocation SET evaluationComment = ? WHERE id = ?'    ,
            [evaluationComment, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Allocation not found'
            });
        }

        res.json({
            success: true,
            message: 'Allocation updated successfully'
        });
    } catch (error) {
        console.error('Error Updating Allocation:' , error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

exports.deleteAllocation = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            'DELETE FROM EvaluationAllocation WHERE id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Allocation not found'
            });
        }

        res.json({
            success: true,
            message: 'Allocation deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting allocation:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// GET allocations by evaluator
exports.getAllocationsByEvaluator = async (req, res) => {
    try {
        const { evaluatorId } = req.params;
        const [rows] = await pool.query(
            `SELECT
                ea.*,
                ev.period as evaluationYear,
                e.name as evaluateeName,
                e.email as evaluateeEmail
              FROM EvaluationAllocation ea
              LEFT JOIN Evaluation ev ON ea.evaluationId = e1.id
              LEFT JOIN Employee e ON ea.evaluateeId = e.id
              WHERE ea.evaluatorId = ?
              ORDER BY ev.evaluationYear DESC`,
              [evaluatorId]
        );

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Error Fetching allocations by evaluator:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// GET allocations by evaluatee
exports.getAllocationsByEvaluatee = async (req, res) => {
    try {
        const { evaluateeId } = req.params;
        const [rows] = await pool.query(
            `SELECT
                ea.*,
                ev.period as evaluationYear,
                e.name as evaluatorName,
                e.email as evaluatorEmail
              FROM EvaluationAllocation ea
              LEFT JOIN Evaluation ev ON ea.evaluationId = ev.id
              LEFT JOIN Employee e ON ea.evaluatorId = e.id
              WHERE ea.evaluateeId = ?
              ORDER BY ev.evaluationYear DESC`,
              [evaluateeId]
        );

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Error fetching allocations by evaluatee:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ========== SELF RESULT ==========

// submit self-evaluation results
exports.submitSelfResults = async (req, res) => {
    try {
        const { id } = req.params;
        const { results } = req.body;

        if (!results || !Array.isArray(results)) {
            return res.status(400).json({
                success: false,
                error: 'Results must ba an array'
            });
        }

        await pool.query(
            'DELETE FROM SelfIndicatorResult WHERE allocationId = ?',
            [id]
        );

        for (const result of results) {
            await pool.query(
                `INSERT INTO SelfIndicatorResult
                (allocationId, indicatorId, selectedLevelId, evidenceUrl, evidenceFilePath)
                VAULES (?, ?, ?, ?, ?)`,
                [id, result.indicatorId, result.selectedLevelId, result.evidenceUrl || null, result.evidenceFilePath || null]
            );
        }

        res.json({
            success: true,
            message: 'Self-evaluation results submitted successfully'
        });
    } catch (error) {
        console.error('Error submitting self results:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// GET self-evaluation results
exports.getSelfResults = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await pool.query(
            `SELECT
                sir.*,
                i.title as indicatorTitle,
                i.indicatorType,
                il.level,
                il.title as levelTitle
                FROM SelfIndicatorResult sir
                LEFT JOIN Indicator i ON sir.indicatorId = i.id
                LEFT JOIN IndicatorLevel il ON sir.selectedLevelId = il.id
                WHERE sir.allocationId = ?`,
                [id]
        );

        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error('Error fetching self results:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// ========== Evaluator Result ==========

// submit evaluation results (from evaluator)
exports.submitResults = async (req, res) => {
    try {
        const { id } = req.params;
        const { results } = req.body;

        if (!results || !Array.isArray(results)) {
            return res.status(400).json({
                success: false,
                error: 'Results must be an array'
            });
        }

        await pool.query(
            'DELETE FROM IndicatorResult WHERE allocationId = ?',
            [id]
        );

        for (const result of results) {
            await pool.query(
                `INSERT INTO IndicatorResult (allocationId, indicatorId, selectedLevelId)
                VALUES (?, ?, ?)`,
                [id, result, indicatorId, result.selectedLevelId]
            );
        }

        res.json({
            success: true,
            message: 'Evaluation Results Submitted Successfully'
        });
    } catch (error) {
        console.error('Error Submitting Results:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};

// GET evaluation results
exports.getResults = async (req, res) => {
  try {
    const { id } = req.params; // allocation id
    
    const [rows] = await pool.query(
      `SELECT 
        ir.*,
        i.title as indicatorTitle,
        i.indicatorType,
        il.level,
        il.title as levelTitle
       FROM IndicatorResult ir
       LEFT JOIN Indicator i ON ir.indicatorId = i.id
       LEFT JOIN IndicatorLevel il ON ir.selectedLevelId = il.id
       WHERE ir.allocationId = ?`,
      [id]
    );
    
    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error fetching results:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};


