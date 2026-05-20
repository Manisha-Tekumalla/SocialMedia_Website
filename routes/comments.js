const express = require("express");

const router = express.Router();

const db = require("../db");

/* ADD COMMENT */

router.post("/",(req,res)=>{

    const {
        user_id,
        post_id,
        comment
    } = req.body;

    db.query(
        `INSERT INTO comments
         (user_id,post_id,comment)
         VALUES(?,?,?)`,
        [user_id,post_id,comment],
        (err)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json({
                message:"Comment Added"
            });

        }
    );

});

/* GET COMMENTS */

router.get("/:postId",(req,res)=>{

    const postId =
        req.params.postId;

    db.query(
        `SELECT comments.*,
                users.username
         FROM comments
         JOIN users
         ON comments.user_id = users.id
         WHERE post_id=?`,
        [postId],
        (err,result)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);

        }
    );

});

module.exports = router;