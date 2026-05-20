const express = require("express");

const router = express.Router();

const db = require("../db");

/* FOLLOW USER */

router.post("/", (req, res) => {

    const {
        follower_id,
        following_id
    } = req.body;

    db.query(
        `SELECT * FROM followers
         WHERE follower_id=? 
         AND following_id=?`,
        [follower_id, following_id],
        (err, result) => {

            if(result.length > 0){

                return res.json({
                    following:true
                });

            }

            db.query(
                `INSERT INTO followers
                 (follower_id,following_id)
                 VALUES(?,?)`,
                [follower_id, following_id],
                (err)=>{

                    if(err){
                        return res.status(500).json(err);
                    }

                    res.json({
                        following:true
                    });

                }
            );

        }
    );

});

/* CHECK FOLLOW */

router.get("/:follower/:following",(req,res)=>{

    const {
        follower,
        following
    } = req.params;

    db.query(
        `SELECT * FROM followers
         WHERE follower_id=?
         AND following_id=?`,
        [follower, following],
        (err,result)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json({
                following:result.length > 0
            });

        }
    );

});

module.exports = router;