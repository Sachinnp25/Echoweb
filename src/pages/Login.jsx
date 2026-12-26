import { useState } from "react";

import {
signInWithEmailAndPassword,
setPersistence,
browserLocalPersistence
}
from "firebase/auth";

import {
auth
}
from "../firebase/firebaseConfig";

function Login(){

const[
email,
setEmail
]=useState("");

const[
password,
setPassword
]=useState("");

const login=async()=>{

try{

await setPersistence(
auth,
browserLocalPersistence
);

await signInWithEmailAndPassword(
auth,
email,
password
);

}
catch(error){

alert(
error.message
);

}

};

return(

<div className="echo-auth-screen"
style={{
height:"100vh",
display:"flex",
justifyContent:"center",
alignItems:"center",
background:"#0B141A"
}}
>

<div className="echo-auth-card"
style={{
width:"350px",
padding:"35px",
borderRadius:"20px",
background:"#111B21",
boxShadow:
"0px 4px 20px rgba(0,0,0,0.4)"
}}
>

<div
style={{
textAlign:"center",
marginBottom:"30px",
color:"white"
}}
>

<h1>Echo</h1>
<img className="echo-brand-mark" src="/assets/echo-brand-logo.webp" alt="Echo logo" />


<p
style={{
opacity:"0.7"
}}
>

Connect instantly

</p>

</div>

<input
type="email"
placeholder="Email"
value={email}
onChange={(e)=>
setEmail(
e.target.value
)
}
style={{
width:"100%",
padding:"14px",
marginBottom:"15px",
border:"none",
borderRadius:"10px",
background:"#1F2C34",
color:"white"
}}
/>

<input
type="password"
placeholder="Password"
value={password}
onChange={(e)=>
setPassword(
e.target.value
)
}
style={{
width:"100%",
padding:"14px",
marginBottom:"20px",
border:"none",
borderRadius:"10px",
background:"#1F2C34",
color:"white"
}}
/>

<button className="echo-primary-button"
onClick={login}

style={{
width:"100%",
padding:"14px",
border:"none",
borderRadius:"10px",
background:"#6366F1",
color:"white",
fontSize:"16px",
cursor:"pointer"
}}
>

Login

</button>

</div>

</div>

);

}

export default Login;