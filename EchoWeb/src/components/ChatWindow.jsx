import { useEffect, useState, useRef, lazy, Suspense } from "react";
import axios from "axios";

import {
auth,
db
}
from "../firebase/firebaseConfig";

import ImageViewer
from "./ImageViewer";

import {
ref,
onValue,
push,
set,
update,
remove
}
from "firebase/database";

// Lazy load the emoji picker for better performance
const EmojiPicker = lazy(() => import("emoji-picker-react"));

function ChatWindow({selectedUser}){

const[messages,setMessages]=useState([]);
const[text,setText]=useState("");
const[selectedImage,setSelectedImage]=useState(null);
const[typing,setTyping]=useState(false);
const[replyMessage,setReplyMessage]=useState(null);
const[editingMessage,setEditingMessage]=useState(null);
const[previewImage,setPreviewImage]=useState(null);
const[
showEmoji,
setShowEmoji
]=useState(false);
const messagesEndRef=
useRef(null);

const senderUid=
auth.currentUser?.uid;

const getChatRoomId=()=>{

if(!selectedUser)
return "";

return senderUid<selectedUser.id

?senderUid+"_"+selectedUser.id

:selectedUser.id+"_"+senderUid;

};

useEffect(()=>{

if(!selectedUser)
return;

const chatRoomId=
getChatRoomId();

const messagesRef=
ref(
db,
"chats/"+chatRoomId+"/messages"
);

onValue(messagesRef,(snapshot)=>{

if(snapshot.exists()){

const data=
snapshot.val();

const list=
Object.values(data);

list.sort(
(a,b)=>
a.timestamp-b.timestamp
);

list.forEach(msg=>{

if(
msg.senderId!==senderUid
&& !msg.seen
){

update(
ref(
db,
"chats/"
+chatRoomId+
"/messages/"
+msg.messageId
),
{
seen:true
}
);

}

});

setMessages(list);

}else{

setMessages([]);

}

});

const typingRef=
ref(
db,
"typing/"
+chatRoomId+
"/"+
selectedUser.id
);

onValue(
typingRef,
(snapshot)=>{

setTyping(
snapshot.val()===true
);

}
);

},[selectedUser]);

useEffect(()=>{

messagesEndRef.current
?.scrollIntoView({

behavior:"smooth"

});

},[messages]);

const handleMessageAction=(msg)=>{

if(
msg.senderId!==senderUid
)
return;

const action=
window.prompt(
"edit / delete"
);

if(action==="edit"){

setEditingMessage(msg);

setText(
msg.message
);

}

if(action==="delete"){

remove(
ref(
db,
"chats/"
+getChatRoomId()
+"/messages/"
+msg.messageId
)
);

}

};

const sendMessage=async()=>{

if(
text.trim()===""
&& !selectedImage
)
return;

const chatRoomId=
getChatRoomId();

let imageUrl="";

if(selectedImage){

const formData=
new FormData();

formData.append(
"file",
selectedImage
);

formData.append(
"upload_preset",
"chat_images"
);

const response=
await axios.post(
"https://api.cloudinary.com/v1_1/dseyeljbm/image/upload",
formData
);

imageUrl=
response.data.secure_url;

}

const messagesRef=
ref(
db,
"chats/"
+chatRoomId+
"/messages"
);

if(editingMessage){

update(

ref(
db,
"chats/"
+chatRoomId+
"/messages/"
+editingMessage.messageId
),

{

message:text,

edited:true

}

);

setEditingMessage(null);
setText("");

return;

}

const newMessageRef=
push(messagesRef);

set(newMessageRef,{

messageId:
newMessageRef.key,

senderId:
senderUid,

message:
text,

imageUrl:
imageUrl,

replyMessage:
replyMessage
?replyMessage.message
:"",

seen:false,

edited:false,

timestamp:
Date.now()

});

set(
ref(
db,
"typing/"
+chatRoomId+
"/"+
senderUid
),
false
);

setText("");
setSelectedImage(null);
setReplyMessage(null);

};

if(!selectedUser){

return(

<div
style={{
flex:1,
display:"flex",
justifyContent:"center",
alignItems:"center",
background: "#090D14",
color:"rgba(255, 255, 255, 0.3)",
fontFamily: "system-ui, -apple-system, sans-serif",
fontSize: "15px",
letterSpacing: "0.5px"
}}
>

Select a chat to start echo messaging

</div>

);

}

return(

<div
style={{
flex:1,
display:"flex",
flexDirection:"column",
background: "#0D1117", // Rich, authentic midnight obsidian base
/* Soft, ultra-low opacity atmospheric radial vignette under the crisp classic cubes texture */
backgroundImage: `
  radial-gradient(circle at 50% 20%, rgba(30, 41, 59, 0.4) 0%, transparent 70%),
  url('https://www.transparenttextures.com/patterns/cubes.png')
`,
backgroundPosition: "center",
fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
}}
>

{/* Header Context Bar */}
<div
style={{
padding:"14px 24px",
background: "rgba(22, 27, 34, 0.85)",
backdropFilter: "blur(20px)",
borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
color:"#F0F6FC",
zIndex: 10
}}
>

<div
style={{
display:"flex",
alignItems:"center"
}}
>

<div
style={{
width:"42px",
height:"42px",
borderRadius:"50%",
background: "linear-gradient(135deg, #2EA043 0%, #238636 100%)", // Sleek emerald identity matrix
display:"flex",
justifyContent:"center",
alignItems:"center",
marginRight:"14px",
fontWeight: "600",
fontSize: "15px",
boxShadow: "0 4px 12px rgba(35, 134, 54, 0.25)"
}}
>

{
selectedUser.name
?.charAt(0)
.toUpperCase()
}

</div>

<div>

<div style={{ fontWeight: "600", fontSize: "15px", letterSpacing: "0.2px" }}>

{
selectedUser.name
}

</div>

<div
style={{
fontSize:"12px",
marginTop: "2px",
color: typing ? "#58A6FF" : "rgba(139, 148, 158, 0.7)",
fontWeight: typing ? "500" : "400"
}}
>

{
typing
?"Typing..."
:selectedUser.status
||"Offline"
}

</div>

</div>

</div>

</div>

{/* Chat Window Messages List Display */}
<div
style={{
flex:1,
padding:"20px 24px",
overflowY:"auto",
display: "flex",
flexDirection: "column",
gap: "2px"
}}
>

{
messages.map((msg,index)=>(

<div
key={msg.messageId}

onDoubleClick={()=>{

if(
msg.senderId===senderUid
){

handleMessageAction(
msg
);

}else{

setReplyMessage(
msg
);

}

}}

style={{
display:"flex",
justifyContent:
msg.senderId===senderUid
?"flex-end"
:"flex-start"
}}
>

<div
style={{
/* Sent messages use a beautiful high-end dark sage gradient, received use a clean premium dark grey */
background:
msg.senderId===senderUid
?"linear-gradient(135deg, #248A3D 0%, #1B662D 100%)"
:"#21262D",

border: msg.senderId===senderUid ? "1px solid rgba(255, 255, 255, 0.08)" : "1px solid rgba(255, 255, 255, 0.03)",
padding: "11px 16px",
margin:"5px 0",
borderRadius:
msg.senderId===senderUid
?"16px 16px 4px 16px"
:"16px 16px 16px 4px",
color: "#F0F6FC",
maxWidth:"65%",
boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
}}
>

{
msg.replyMessage&&(

<div
style={{
fontSize:"12px",
color: "rgba(240, 246, 252, 0.6)",
marginBottom: "6px",
borderLeft: "2px solid #58A6FF",
paddingLeft: "8px",
background: "rgba(0, 0, 0, 0.15)",
paddingTop: "4px",
paddingBottom: "4px",
borderRadius: "4px"
}}
>

{
msg.replyMessage
}

</div>

)
}

<div style={{ fontSize: "14.5px", lineHeight: "1.5", wordBreak: "break-word" }}>

{
msg.message
}

</div>

{
msg.imageUrl&&(

<img
src={msg.imageUrl}
alt=""
onClick={()=>
setPreviewImage(
msg.imageUrl
)
}
style={{
width:"100%",
maxWidth:"260px",
marginTop:"10px",
borderRadius:"10px",
cursor:"pointer",
border: "1px solid rgba(255,255,255,0.08)",
boxShadow: "0 4px 12px rgba(0,0,0,0.3)"
}}
/>

)
}

<div
style={{
fontSize:"10.5px",
marginTop:"5px",
color: "rgba(240, 246, 252, 0.45)",
textAlign:"right",
display: "flex",
justifyContent: "flex-end",
alignItems: "center",
gap: "4px"
}}
>

{
new Date(
msg.timestamp
).toLocaleTimeString(
[],
{
hour:"2-digit",
minute:"2-digit"
}
)
}

{
msg.edited
&&" • edited"
}

{
msg.senderId===senderUid
&&(
<span style={{ color: msg.seen ? "#58A6FF" : "rgba(240, 246, 252, 0.3)", fontWeight: "600" }}>
{msg.seen ?" ✓✓" :" ✓"}
</span>
)
}

</div>

</div>

</div>

))

}

<div
ref={messagesEndRef}
/>

</div>

{/* Active Context-Bar Box for Replies */}
{
replyMessage&&(

<div
style={{
padding:"10px 24px",
background: "#161B22",
borderTop: "1px solid rgba(255, 255, 255, 0.05)",
color:"#58A6FF",
fontSize: "13px",
display: "flex",
justifyContent: "space-between",
alignItems: "center"
}}
>

<div>
<span style={{ color: "rgba(139, 148, 158, 0.6)" }}>Replying to: </span>
<span style={{ color: "#F0F6FC", marginLeft: "4px", fontWeight: "500" }}>{replyMessage.message}</span>
</div>

<button 
onClick={() => setReplyMessage(null)}
style={{ background: "none", border: "none", color: "rgba(139, 148, 158, 0.6)", cursor: "pointer", fontSize: "14px" }}
>
✕
</button>

</div>

)
}

{/* Input Utility Action Panel Area */}
<div
style={{
padding:"14px 24px",
background: "rgba(22, 27, 34, 0.7)",
backdropFilter: "blur(20px)",
borderTop: "1px solid rgba(255, 255, 255, 0.05)"
}}
>

<div
style={{
display:"flex",
gap:"12px",
position:"relative",
alignItems: "center"
}}
>

<button

onClick={()=>
setShowEmoji(
!showEmoji
)
}

style={{
width:"42px",
height:"42px",
border:"none",
borderRadius:"50%",
background: showEmoji ? "rgba(46, 160, 67, 0.15)" : "#21262D",
border: showEmoji ? "1px solid #2EA043" : "1px solid rgba(255, 255, 255, 0.04)",
color: showEmoji ? "#56D364" : "#H8H8H8",
cursor:"pointer",
fontSize: "18px",
display: "flex",
justifyContent: "center",
alignItems:"center",
transition: "all 0.2s ease"
}}
>

😊

</button>

{
showEmoji && (

<div
style={{
position:"absolute",
bottom:"60px",
left:"0px",
zIndex:"999",
boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
borderRadius: "12px",
overflow: "hidden"
}}
>

<Suspense fallback={<div style={{ color: "white", padding: "10px", background: "#161B22" }}>Loading...</div>}>
<EmojiPicker
theme="dark"
emojiStyle="apple"
height={360}
width={310}
skinTonesDisabled={true}
previewConfig={{ showPreview: false }}
onEmojiClick={(emojiData)=>{

setText(
(prev)=>
prev + emojiData.emoji
);

}}
/>
</Suspense>

</div>

)

}

<label
style={{
width:"42px",
height:"42px",
borderRadius:"50%",
background: selectedImage ? "rgba(46, 160, 67, 0.15)" : "#21262D",
border: selectedImage ? "1px solid #2EA043" : "1px solid rgba(255, 255, 255, 0.04)",
display:"flex",
justifyContent:"center",
alignItems:"center",
cursor:"pointer",
color:"white",
fontSize: "18px",
transition: "all 0.2s ease"
}}
>

📎

<input
type="file"
accept="image/*"
style={{
display:"none"
}}
onChange={(e)=>
setSelectedImage(
e.target.files[0]
)
}
/>

</label>

<input
value={text}

onChange={(e)=>{

setText(
e.target.value
);

set(
ref(
db,
"typing/"
+getChatRoomId()
+"/"+
senderUid
),
e.target.value.length>0
);

}}

onKeyDown={(e)=>{

if(
e.key==="Enter"
){

sendMessage();

}

}}

placeholder={selectedImage ? "Image selected! Send or type a caption..." : "Type message..."}

style={{
flex:1,
padding:"12px 20px",
border:"1px solid rgba(255, 255, 255, 0.05)",
borderRadius:"22px",
background: "#0D1117",
color:"#F0F6FC",
fontFamily: "inherit",
fontSize: "14.5px",
outline: "none",
boxShadow: "inset 0 1px 3px rgba(0,0,0,0.4)"
}}
/>

<button
onClick={sendMessage}
style={{
width:"42px",
height:"42px",
border:"none",
borderRadius:"50%",
background: "linear-gradient(135deg, #2EA043 0%, #238636 100%)",
color:"white",
cursor: "pointer",
fontSize: "15px",
display: "flex",
justifyContent: "center",
alignItems: "center",
boxShadow: "0 4px 12px rgba(35, 134, 54, 0.2)",
transition: "transform 0.2s ease"
}}
onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.03)"}
onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
>

➤

</button>

</div>

</div>

<ImageViewer
image={previewImage}
close={()=>
setPreviewImage(null)
}
/>

</div>

);

}

export default ChatWindow;