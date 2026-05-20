/* =========================
   CURRENT USER
========================= */

const currentUser =
    JSON.parse(
        localStorage.getItem("user")
    );

/* =========================
   REGISTER
========================= */

async function registerUser(){

    const username =
        document.getElementById("username").value;

    const email =
        document.getElementById("email").value;

    const password =
        document.getElementById("password").value;

    const response =
        await fetch("/api/users/register",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                username,
                email,
                password
            })

        });

    const data =
        await response.json();

    alert(data.message);

    if(data.message.includes("Successfully")){

        window.location.href =
            "login.html";

    }

}

/* =========================
   LOGIN
========================= */

async function loginUser(){

    const email =
        document.getElementById(
            "loginEmail"
        ).value;

    const password =
        document.getElementById(
            "loginPassword"
        ).value;

    const response =
        await fetch("/api/users/login",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({
                email,
                password
            })

        });

    const data =
        await response.json();

    alert(data.message);

    if(data.message.includes("Successful")){

        localStorage.setItem(
            "user",
            JSON.stringify(data.user)
        );

        window.location.href =
            "feed.html";

    }

}

/* =========================
   LOAD POSTS
========================= */

async function loadPosts(){

    const response =
        await fetch("/api/posts");

    const posts =
        await response.json();

    const container =
        document.querySelector(
            ".feed-container"
        );

    if(!container) return;

    const createPostBox =
        document.querySelector(
            ".create-post"
        );

    container.innerHTML = "";

    if(createPostBox){
        container.appendChild(
            createPostBox
        );
    }

    posts.forEach(post=>{

        const isOwnPost =
            currentUser &&
            currentUser.id === post.user_id;

        const postElement =
            document.createElement("div");

        postElement.classList.add(
            "post-card"
        );

        postElement.innerHTML = `

           <div class="post-header">

    <img
        src="${post.profile_pic}"
        onerror="this.src='https://i.imgur.com/HeIi0wU.png'"
    >

    <div class="post-user-info">
                    <h3
                        class="clickable-user"
                        onclick="openUserProfile(${post.user_id})"
                    >
                        ${
                            post.full_name ||
                            post.username
                        }
                    </h3>

                    <p>
                        ${
                            new Date(post.created_at)
                            .toLocaleString()
                        }
                    </p>

                </div>

            </div>

            <div class="post-content">
    ${post.content}
</div>

${
    post.post_image
    ?
    `
    <img
        src="${post.post_image}"
        class="post-image"
    >
    `
    :
    ""
}

            <div class="post-actions">

                <button onclick="likePost(${post.id})">
                    ❤️ ${post.likes_count}
                </button>

                <button onclick="toggleComments(${post.id})">
                    💬 ${post.comments_count || 0}
                </button>

                ${
                    !isOwnPost
                    ?
                    `
                    <button
                        id="follow-btn-${post.user_id}"
                        onclick="followUser(${post.user_id})"
                    >
                        Follow
                    </button>
                    `
                    :
                    ""
                }

            </div>

            <div
                id="comments-${post.id}"
                class="comments-section"
            ></div>

            <div class="comment-input-box">

                <input
                    type="text"
                    id="comment-input-${post.id}"
                    placeholder="Write a comment..."
                >

                <button
                    onclick="addComment(${post.id})"
                >
                    Post
                </button>

            </div>

        `;

        container.appendChild(
            postElement
        );

        if(!isOwnPost){

            checkFollow(
                post.user_id
            );

        }

    });

}

/* =========================
   CREATE POST
========================= */

async function createPost(){

    if(!currentUser){

        alert("Please Login");

        return;

    }

    const content =
        document.getElementById(
            "postContent"
        ).value;

    if(content.trim() === ""){

        alert("Write Something");

        return;

    }

    await fetch("/api/posts/create",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            user_id:currentUser.id,
            content

        })

    });

    document.getElementById(
        "postContent"
    ).value = "";

    loadPosts();

}

/* =========================
   LIKE POST
========================= */

async function likePost(postId){

    await fetch("/api/likes",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            user_id:currentUser.id,
            post_id:postId

        })

    });

    loadPosts();

}

/* =========================
   COMMENTS
========================= */

async function toggleComments(postId){

    const container =
        document.getElementById(
            `comments-${postId}`
        );

    if(
        container.dataset.loaded ===
        "true"
    ){

        container.innerHTML = "";

        container.dataset.loaded =
            "false";

        return;

    }

    const response =
        await fetch(
            `/api/comments/${postId}`
        );

    const comments =
        await response.json();

    container.innerHTML = "";

    comments.forEach(comment=>{

        container.innerHTML += `

            <div class="single-comment">

                <strong>
                    ${
                        comment.full_name ||
                        comment.username
                    }
                </strong>

                <p>
                    ${comment.comment}
                </p>

            </div>

        `;

    });

    container.dataset.loaded =
        "true";

}

async function addComment(postId){

    const input =
        document.getElementById(
            `comment-input-${postId}`
        );

    const comment =
        input.value;

    if(comment.trim() === "") return;

    await fetch("/api/comments",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            user_id:currentUser.id,
            post_id:postId,
            comment

        })

    });

    input.value = "";

    const container =
        document.getElementById(
            `comments-${postId}`
        );

    container.dataset.loaded =
        "false";

    toggleComments(postId);

    loadPosts();

}

/* =========================
   FOLLOW
========================= */

async function followUser(userId){

    await fetch("/api/follow",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            follower_id:currentUser.id,
            following_id:userId

        })

    });

    checkFollow(userId);

}

async function checkFollow(userId){

    const response =
        await fetch(
            `/api/follow/${currentUser.id}/${userId}`
        );

    const data =
        await response.json();

    const button =
        document.getElementById(
            `follow-btn-${userId}`
        );

    if(!button) return;

    if(data.following){

        button.innerText =
            "Following";

        button.style.background =
            "#16a34a";

    }

}

/* =========================
   PROFILE
========================= */

async function loadProfile(){

    if(!currentUser) return;

    const response =
        await fetch(
            `/api/users/${currentUser.id}`
        );

    const user =
        await response.json();

    document.getElementById(
        "profilePic"
    ).src =
        user.profile_pic;

    document.getElementById(
        "profileName"
    ).innerText =
        user.full_name ||
        user.username;

    document.getElementById(
        "profileBio"
    ).innerText =
        user.bio;

}

/* =========================
   SAVE PROFILE
========================= */

async function saveProfile(){

    const full_name =
        document.getElementById(
            "editName"
        ).value;

    const bio =
        document.getElementById(
            "editBio"
        ).value;

    const profile_pic =
        document.getElementById(
            "editDP"
        ).value;

    await fetch(
        `/api/users/update/${currentUser.id}`,
        {

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                full_name,
                bio,
                profile_pic

            })

        }
    );

    currentUser.full_name =
        full_name;

    currentUser.bio =
        bio;

    currentUser.profile_pic =
        profile_pic;

    localStorage.setItem(
        "user",
        JSON.stringify(currentUser)
    );

    alert("Profile Updated");

    loadProfile();

}

/* =========================
   OPEN PROFILE
========================= */

function openUserProfile(userId){

    window.location.href =
        `user.html?id=${userId}`;

}

/* =========================
   LOGOUT
========================= */

function logout(){

    localStorage.removeItem(
        "user"
    );

    window.location.href =
        "login.html";

}

/* =========================
   AUTO LOAD
========================= */

if(
    window.location.pathname.includes(
        "feed.html"
    )
){

    loadPosts();

}

if(
    window.location.pathname.includes(
        "profile.html"
    )
){

    loadProfile();

}