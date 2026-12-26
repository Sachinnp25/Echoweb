function ImageViewer({

image,
close

}){

if(!image)
return null;

return(

<div className="echo-image-viewer"
onClick={close}

style={{
position:"fixed",
top:0,
left:0,
right:0,
bottom:0,
background:"rgba(19, 43, 37, 0.92)",
display:"flex",
justifyContent:"center",
alignItems:"center",
zIndex:9999
}}
>

<img
src={image}
alt="preview"

onClick={(e)=>{

e.stopPropagation();

}}

style={{
maxWidth:"90%",
maxHeight:"90%",
borderRadius:"12px"
}}
/>

<button

onClick={close}

style={{
position:"absolute",
top:"20px",
right:"20px",
border:"none",
width:"40px",
height:"40px",
borderRadius:"50%",
background:"#159B83",
color:"white",
cursor:"pointer",
fontSize:"18px"
}}
>

✕

</button>

</div>

);

}

export default ImageViewer;