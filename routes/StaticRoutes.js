const express=require('express');
const router =express.Router();

router.get('/',(req,res)=>{
    console.log('Home route hit');
    return res.render('home');
});

router.get('/signup',(req,res)=>{
    console.log('Signup route hit');
    return res.render('signup');
});
router.get('/login',(req,res)=>{
    console.log('login route hit');
    return res.render('login');
});

module.exports=router;