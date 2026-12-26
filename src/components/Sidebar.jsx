import { useEffect, useState } from "react";

import {
auth,
db
}
from "../firebase/firebaseConfig";

import {
ref,
onValue
}
from "firebase/database";

function Sidebar({setSelectedUser, selectedUser}){

const[
users,
setUsers
]=useState([]);

const[
search,
setSearch
]=useState("");

const senderUid=
auth.currentUser?.uid;

useEffect(() => {
const usersRef = ref(db, "users");

const unsubscribe = onValue(usersRef, (snapshot) => {
if (snapshot.exists()) {
const data = snapshot.val();
const list = Object.keys(data)
  .filter((uid) => uid !== senderUid)
  .map((uid) => ({
    id: uid,
    ...data[uid],
  }));
setUsers(list);
} else {
setUsers([]);
}
});
return () => unsubscribe();
}, [senderUid]);

const filteredUsers=
users.filter(user=>

(user.name||"")

.toLowerCase()

.includes(

search.toLowerCase()

)

);

return(

<div className="echo-sidebar"
style={{
width:"320px",
background: "#161B22", // Sleek container dark gray
borderRight: "1px solid rgba(255, 255, 255, 0.05)",
padding:"20px 16px",
color:"#F0F6FC",
display:"flex",
flexDirection:"column",
fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
}}
>

{/* Sidebar Header Section */}
<div
style={{
display:"flex",
justifyContent:"space-between",
alignItems:"center",
marginBottom:"20px",
padding: "0 4px"
}}
>

<h2
style={{
fontSize: "20px",
fontWeight: "700",
letterSpacing: "-0.4px",
background: "linear-gradient(135deg, #FFF 60%, rgba(255,255,255,0.7) 100%)",
WebkitBackgroundClip: "text",
WebkitTextFillColor: "transparent"
}}
>

Echo Chat

</h2>

<button className="echo-lock-button"

onClick={()=>{

localStorage.removeItem(
"echoUnlocked"
);

window.location.reload();

}}

style={{
border:"1px solid rgba(255, 255, 255, 0.08)",
width: "36px",
height: "36px",
borderRadius:"50%",
background: "rgba(255, 255, 255, 0.03)",
color:"white",
cursor:"pointer",
display: "flex",
justifyContent: "center",
alignItems: "center",
fontSize: "14px",
transition: "all 0.2s ease"
}}
onMouseEnter={(e) => {
  e.currentTarget.style.background = "rgba(255, 255, 255, 0.08)";
}}
onMouseLeave={(e) => {
  e.currentTarget.style.background = "rgba(255, 255, 255, 0.03)";
}}
>

🔒

</button>

</div>

{/* Beautiful Search Input Field */}
<div style={{ position: "relative", marginBottom: "20px" }}>
<input className="echo-search"
placeholder="Search conversations..."

value={search}

onChange={(e)=>
setSearch(
e.target.value
)
}

style={{
width: "100%",
padding:"12px 16px",
border:"1px solid rgba(255, 255, 255, 0.06)",
borderRadius:"12px",
background:"#0D1117",
color:"#F0F6FC",
fontSize: "14px",
outline: "none",
boxShadow: "inset 0 1px 2px rgba(0,0,0,0.2)",
fontFamily: "inherit"
}}
/>
</div>

{/* Filtered Active Users List Context Container */}
<div
style={{
overflowY:"auto",
flex:1,
paddingRight: "4px"
}}
>

{

filteredUsers.map(
(user)=>(

<div

key={user.id}
className={`echo-user-row ${selectedUser?.id === user.id ? "echo-user-row-active" : ""}`}
role="button"
tabIndex={0}
onKeyDown={(event) => {
  if (event.key === "Enter" || event.key === " ") setSelectedUser(user);
}}

onClick={()=>{

setSelectedUser(
user
);

}}

style={{
padding:"12px",
marginBottom:"6px",
borderRadius:"12px",
background: "transparent",
cursor:"pointer",
display:"flex",
alignItems:"center",
transition: "all 0.2s ease",
border: "1px solid transparent"
}}
>

{/* Custom Avatar Gradient Context Bubble */}
<div className="echo-avatar"
style={{
width:"44px",
height:"44px",
borderRadius:"50%",
background: "linear-gradient(135deg, #2EA043 0%, #238636 100%)",
display:"flex",
justifyContent:"center",
alignItems:"center",
marginRight:"14px",
fontWeight:"600",
fontSize: "15px",
color: "white",
boxShadow: "0 2px 8px rgba(35, 134, 54, 0.15)"
}}
>

{
user.name
?user.name
.charAt(0)
.toUpperCase()
:"U"
}

</div>

<div style={{ flex: 1 }}>

<div className="echo-user-name"
style={{
fontWeight:"600",
fontSize: "14.5px",
color: "#F0F6FC",
letterSpacing: "0.1px"
}}
>

{user.name}

</div>

<div
className={`echo-user-status ${user.status === "Online" ? "is-online" : ""}`}
style={{
fontSize:"12.5px",
opacity:"0.8",
color: user.status === "Online" ? "#56D364" : "#8B949E",
marginTop: "2px",
fontWeight: user.status === "Online" ? "500" : "400"
}}
>

{
user.status
||"Offline"
}

</div>

</div>

</div>

)

)

}

{filteredUsers.length === 0 && (
<div className="echo-no-users">
No users found
</div>
)}

</div>

</div>

);

}

export default Sidebar;