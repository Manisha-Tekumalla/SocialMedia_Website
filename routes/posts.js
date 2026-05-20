const express = require("express");

const router = express.Router();

const db = require("../db");

/* =========================
   CREATE POST
========================= */

router.post("/create", (req, res) => {

    const { user_id, content } = req.body;

    if (!user_id || !content) {
        return res.status(400).json({
            message: "Missing Data"
        });
    }

    db.query(

        "INSERT INTO posts(user_id, content) VALUES(?, ?)",

        [user_id, content],

        (err, result) => {

            if (err) {
                console.log(err);

                return res.status(500).json(err);
            }

            res.json({
                message: "Post Created Successfully"
            });

        }
    );

});

/* =========================
   GET ALL POSTS
========================= */

router.get("/", (req, res) => {

    const sql = `

    SELECT

        posts.*,

        users.username,
        users.full_name,
        users.profile_pic,

        (
            SELECT COUNT(*)
            FROM likes
            WHERE likes.post_id = posts.id
        ) AS likes_count,

        (
            SELECT COUNT(*)
            FROM comments
            WHERE comments.post_id = posts.id
        ) AS comments_count

    FROM posts

    JOIN users
    ON posts.user_id = users.id

    ORDER BY posts.created_at DESC
    `;

    db.query(sql, (err, result) => {

        if (err) {

            console.log(err);

            return res.status(500).json(err);

        }

        res.json(result);

    });

});

module.exports = router;