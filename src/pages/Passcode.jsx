import { useState,useEffect } from "react";

function Passcode({unlock}){

const[
passcode,
setPasscode
]=useState("");

const[
isFirstTime,
setIsFirstTime
]=useState(false);

useEffect(()=>{

const savedPasscode=
localStorage.getItem(
"echoPasscode"
);

if(
!savedPasscode
){

setIsFirstTime(
true
);

}

},[]);

const verifyPasscode=()=>{

if(
isFirstTime
){

if(
passcode.length!==4
){

alert(
"Passcode must be 4 digits"
);

return;

}

localStorage.setItem(
"echoPasscode",
passcode
);

unlock();

return;

}

const savedPasscode=
localStorage.getItem(
"echoPasscode"
);

if(
savedPasscode===passcode
){

unlock();

}
else{

alert(
"Wrong passcode"
);

}

};

return(

<div className="echo-lock-screen"
style={{
height:"100vh",
display:"flex",
justifyContent:"center",
alignItems:"center",
background:"#0F172A"
}}
>

<div className="echo-lock-card"
style={{
width:"320px",
padding:"30px",
borderRadius:"20px",
background:"#111B21",
textAlign:"center",
color:"white",
boxShadow:
"0px 4px 20px rgba(0,0,0,0.4)"
}}
>

<img className="echo-brand-mark" src="/assets/echo-brand-logo.webp" alt="Echo logo" />
<h2>

Echo Lock

</h2>

<p
style={{
opacity:"0.7",
fontSize:"14px"
}}
>

{
isFirstTime
?"Create 4-digit passcode"
:"Enter passcode"
}

</p>

<input
type="password"
maxLength="4"
value={passcode}
onChange={(e)=>{

const value=
e.target.value.replace(
/[^0-9]/g,
""
);

setPasscode(
value
);

}}
style={{
width:"100%",
padding:"14px",
marginTop:"15px",
border:"none",
borderRadius:"10px",
background:"#1F2C34",
color:"white",
fontSize:"18px",
textAlign:"center",
letterSpacing:"10px"
}}
/>

<button className="echo-primary-button"
onClick={verifyPasscode}
style={{
marginTop:"20px",
width:"100%",
padding:"14px",
border:"none",
borderRadius:"10px",
background:"#6366F1",
color:"white",
cursor:"pointer"
}}
>

Unlock

</button>

</div>

</div>

);

}

export default Passcode;