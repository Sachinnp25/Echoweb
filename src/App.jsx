import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Chat from "./pages/Chat";
import Passcode from "./pages/Passcode";

import { auth } from "./firebase/firebaseConfig";

import {
onAuthStateChanged
}
from "firebase/auth";

function App(){

const[
user,
setUser
]=useState(null);

const[
loading,
setLoading
]=useState(true);

const[
unlocked,
setUnlocked
]=useState(

localStorage.getItem(
"echoUnlocked"
)==="true"

);

useEffect(()=>{

const unsubscribe=

onAuthStateChanged(

auth,

(currentUser)=>{

setUser(
currentUser
);

setLoading(
false
);

}

);

return()=>unsubscribe();

},[]);

if(loading){

return(

<div className="echo-loading"
style={{
height:"100vh",
display:"flex",
justifyContent:"center",
alignItems:"center",
background:"#0F172A",
color:"white",
fontSize:"18px"
}}
>

Loading...

</div>

);

}

if(!unlocked){

return(

<Passcode

unlock={()=>{

localStorage.setItem(
"echoUnlocked",
"true"
);

setUnlocked(
true
);

}}

/>

);

}

return(

user
?<Chat/>
:<Login/>

);

}

export default App;