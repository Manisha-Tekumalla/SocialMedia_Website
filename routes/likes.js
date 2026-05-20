const express = require("express");

const router = express.Router();

const db = require("../db");

/* LIKE POST */

router.post("/", (req, res) => {

    const { user_id, post_id } = req.body;

    db.query(
        "INSERT INTO likes(user_id,post_id) VALUES(?,?)",
        [user_id, post_id],
        (err) => {

            if (err) {
                return res.status(500).json(err);
            }

            db.query(
                "UPDATE posts SET likes_count = likes_count + 1 WHERE id=?",
                [post_id]
            );

            res.json({
                message: "Post Liked"
            });
        }
    );
});

module.exports = router;