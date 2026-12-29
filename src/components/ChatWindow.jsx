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
remove,
query,
orderByChild,
limitToLast,
endAt,
get
}
from "firebase/database";

// Lazy load the emoji picker for better performance
const EmojiPicker = lazy(() => import("emoji-picker-react"));

function ChatWindow({selectedUser}){

const[messages,setMessages]=useState([]);
const[loadingOlder,setLoadingOlder]=useState(false);
const[hasOlderMessages,setHasOlderMessages]=useState(true);
const olderScrollHeightRef=useRef(null);
const messagesContainerRef=useRef(null);
const shouldStickToBottomRef=useRef(true);
const initialPageLoadedRef=useRef(false);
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

const chatRoomId=getChatRoomId();
const messagesRef=ref(db,"chats/"+chatRoomId+"/messages");
// Keep a live listener on only the newest page. Older pages are fetched on demand.
const latestMessagesQuery=query(messagesRef,orderByChild("timestamp"),limitToLast(100));

const unsubscribeMessages=onValue(latestMessagesQuery,(snapshot)=>{
  const latest=snapshot.exists()
    ? Object.values(snapshot.val()).sort((a,b)=>a.timestamp-b.timestamp)
    : [];

  setMessages((current)=>{
    const byId=new Map(current.map((message)=>[message.messageId,message]));
    latest.forEach((message)=>byId.set(message.messageId,message));
    return Array.from(byId.values()).sort((a,b)=>a.timestamp-b.timestamp);
  });
  setHasOlderMessages(snapshot.size>=100);
  if(!initialPageLoadedRef.current){
    initialPageLoadedRef.current=true;
    requestAnimationFrame(()=>{
      const container=messagesContainerRef.current;
      if(container) container.scrollTop=container.scrollHeight;
    });
  }

  latest.forEach((msg)=>{
    if(msg.senderId!==senderUid&&!msg.seen){
      update(ref(db,"chats/"+chatRoomId+"/messages/"+msg.messageId),{seen:true});
    }
  });
});

const typingRef=ref(db,"typing/"+chatRoomId+"/"+selectedUser.id);
const unsubscribeTyping=onValue(typingRef,(snapshot)=>setTyping(snapshot.val()===true));

setMessages([]);
setHasOlderMessages(true);
initialPageLoadedRef.current=false;
shouldStickToBottomRef.current=true;
return ()=>{
  unsubscribeMessages();
  unsubscribeTyping();
};
},[selectedUser]);

const loadOlderMessages=async()=>{
  if(!selectedUser||loadingOlder||!hasOlderMessages||messages.length===0)return;
  const oldest=messages[0];
  if(!oldest||typeof oldest.timestamp!=="number")return;

  setLoadingOlder(true);
  const container=messagesContainerRef.current;
  olderScrollHeightRef.current=container?container.scrollHeight:0;
  try{
    const messagesRef=ref(db,"chats/"+getChatRoomId()+"/messages");
    const olderQuery=query(messagesRef,orderByChild("timestamp"),endAt(oldest.timestamp-1),limitToLast(100));
    const snapshot=await get(olderQuery);
    const older=snapshot.exists()?Object.values(snapshot.val()):[];
    older.sort((a,b)=>a.timestamp-b.timestamp);
    if(older.length===0){setHasOlderMessages(false);return;}
    setMessages((current)=>{
      const byId=new Map(older.map((message)=>[message.messageId,message]));
      current.forEach((message)=>byId.set(message.messageId,message));
      return Array.from(byId.values()).sort((a,b)=>a.timestamp-b.timestamp);
    });
    if(older.length<100)setHasOlderMessages(false);
  }catch(error){
    console.error("Unable to load older messages:",error);
  }finally{
    setLoadingOlder(false);
  }
};

const handleMessagesScroll=(event)=>{
  const element=event.currentTarget;
  shouldStickToBottomRef.current=(element.scrollHeight-element.scrollTop-element.clientHeight)<100;
  if(element.scrollTop<=80)loadOlderMessages();
};

useEffect(()=>{
  const container=messagesContainerRef.current;
  if(!container)return;
  if(olderScrollHeightRef.current!==null){
    const previousHeight=olderScrollHeightRef.current;
    container.scrollTop+=container.scrollHeight-previousHeight;
    olderScrollHeightRef.current=null;
    return;
  }
  if(shouldStickToBottomRef.current){
    container.scrollTop=container.scrollHeight;
  }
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

// Keep the newest outgoing message visible at the bottom.
shouldStickToBottomRef.current=true;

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

<div className="echo-empty-state"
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

<div className="echo-chat-window"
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
<div className="echo-chat-header"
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

<div className="echo-avatar"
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

<div className="echo-chat-status"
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
<div className="echo-messages"
ref={messagesContainerRef}
onScroll={handleMessagesScroll}
style={{
flex:1,
padding:"20px 24px",
overflowY:"auto",
minHeight:0,
display: "flex",
flexDirection: "column",
alignItems:"stretch",
gap: "2px",
overscrollBehavior:"contain"
}}
>

{loadingOlder&&<div style={{textAlign:"center",padding:"8px",fontSize:"12px",color:"#71827C"}}>Loading older messages…</div>}
{!hasOlderMessages&&messages.length>0&&<div style={{textAlign:"center",padding:"8px",fontSize:"11px",color:"#71827C"}}>Beginning of conversation</div>}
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
width:"100%",
flex:"0 0 auto",
minWidth:0,
boxSizing:"border-box",
justifyContent:
msg.senderId===senderUid
?"flex-end"
:"flex-start"
}}
>

<div className={`echo-message-bubble ${msg.senderId===senderUid ? "echo-message-sent" : "echo-message-received"}`}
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
flexShrink:0,
minWidth:0,
boxSizing:"border-box",
boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
}}
>

{
msg.replyMessage&&(

<div className="echo-reply-preview"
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

<div className="echo-message-meta"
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

<div className="echo-reply-bar"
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
<div className="echo-chat-footer"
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
theme="light"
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

<input className="echo-composer-input"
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

<button className="echo-send-button"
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