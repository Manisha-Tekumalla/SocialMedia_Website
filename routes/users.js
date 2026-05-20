const express = require("express");

const bcrypt = require("bcrypt");

const router = express.Router();

const db = require("../db");

/* REGISTER */

router.post("/register", async(req,res)=>{

    const {
        username,
        email,
        password
    } = req.body;

    const hashedPassword =
        await bcrypt.hash(password,10);

    db.query(
        `INSERT INTO users
         (username,email,password)
         VALUES(?,?,?)`,
        [
            username,
            email,
            hashedPassword
        ],
        (err)=>{

            if(err){

                return res.status(500).json({
                    message:"Registration Failed"
                });

            }

            res.json({
                message:
                "User Registered Successfully"
            });

        }
    );

});

/* LOGIN */

router.post("/login",(req,res)=>{

    const {
        email,
        password
    } = req.body;

    db.query(
        "SELECT * FROM users WHERE email=?",
        [email],
        async(err,result)=>{

            if(result.length === 0){

                return res.status(400).json({
                    message:"User Not Found"
                });

            }

            const user =
                result[0];

            const validPassword =
                await bcrypt.compare(
                    password,
                    user.password
                );

            if(!validPassword){

                return res.status(400).json({
                    message:"Wrong Password"
                });

            }

            res.json({
                message:"Login Successful",
                user
            });

        }
    );

});

/* GET USER PROFILE */

router.get("/:id",(req,res)=>{

    const id =
        req.params.id;

    db.query(
        `SELECT id,
                username,
                bio,
                profile_pic
         FROM users
         WHERE id=?`,
        [id],
        (err,result)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json(result[0]);

        }
    );

});

/* FOLLOWERS COUNT */

router.get("/followers/:id",(req,res)=>{

    const id =
        req.params.id;

    db.query(
        `SELECT COUNT(*) AS followers
         FROM followers
         WHERE following_id=?`,
        [id],
        (err,result)=>{

            res.json(result[0]);

        }
    );

});

/* FOLLOWING COUNT */

router.get("/following/:id",(req,res)=>{

    const id =
        req.params.id;

    db.query(
        `SELECT COUNT(*) AS following
         FROM followers
         WHERE follower_id=?`,
        [id],
        (err,result)=>{

            res.json(result[0]);

        }
    );

});

/* USER POSTS */

router.get("/posts/:id",(req,res)=>{

    const id =
        req.params.id;

    db.query(
        `SELECT *
         FROM posts
         WHERE user_id=?
         ORDER BY id DESC`,
        [id],
        (err,result)=>{

            res.json(result);

        }
    );

});
/* UPDATE PROFILE */

router.post("/update/:id",(req,res)=>{

    const id =
        req.params.id;

    const {
        full_name,
        bio,
        profile_pic
    } = req.body;

    db.query(
        `UPDATE users
         SET full_name=?,
             bio=?,
             profile_pic=?
         WHERE id=?`,
        [
            full_name,
            bio,
            profile_pic,
            id
        ],
        (err)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json({
                message:"Profile Updated"
            });

        }
    );

});

/* GET FOLLOWERS LIST */

router.get("/followers/list/:id",(req,res)=>{

    const id =
        req.params.id;

    db.query(
        `SELECT users.id,
                users.username,
                users.profile_pic
         FROM followers
         JOIN users
         ON followers.follower_id = users.id
         WHERE followers.following_id=?`,
        [id],
        (err,result)=>{

            res.json(result);

        }
    );

});

/* GET FOLLOWING LIST */

router.get("/following/list/:id",(req,res)=>{

    const id =
        req.params.id;

    db.query(
        `SELECT users.id,
                users.username,
                users.profile_pic
         FROM followers
         JOIN users
         ON followers.following_id = users.id
         WHERE followers.follower_id=?`,
        [id],
        (err,result)=>{

            res.json(result);

        }
    );

});
module.exports = router;