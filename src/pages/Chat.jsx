import { useState,useEffect } from "react";

import Sidebar
from "../components/Sidebar";

import ChatWindow
from "../components/ChatWindow";

import {
auth,
db
}
from "../firebase/firebaseConfig";

import {
ref,
set
}
from "firebase/database";

function Chat(){

const[
selectedUser,
setSelectedUser
]=useState(null);

const[
isMobile,
setIsMobile
]=useState(
window.innerWidth<768
);

useEffect(()=>{

const resize=()=>{

setIsMobile(
window.innerWidth<768
);

};

window.addEventListener(
"resize",
resize
);

return()=>{

window.removeEventListener(
"resize",
resize
);

};

},[]);

useEffect(()=>{

if(
!auth.currentUser
)return;

const statusRef=
ref(
db,
"users/"
+auth.currentUser.uid+
"/status"
);

set(
statusRef,
"Online"
);

return()=>{

set(
statusRef,
"Offline"
);

};

},[]);

return(

<div className="echo-app-shell"
style={{
display:"flex",
height:"100vh",
overflow:"hidden",
background:"#0F172A"
}}
>

{
(!isMobile
|| !selectedUser)

&&

<Sidebar
setSelectedUser={setSelectedUser}
selectedUser={selectedUser}
/>

}

{
(!isMobile
|| selectedUser)

&&

<ChatWindow
selectedUser={
selectedUser
}
/>

}

</div>

);

}

export default Chat;