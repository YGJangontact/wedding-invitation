export function bindMapGestures(frame: HTMLElement, activate: () => void) {
 // A tap opens the place; a drag or pinch must never follow its link.
 let gesture:{id:number;x:number;y:number;moved:boolean}|null=null;
 let suppressClick=false;
 frame.addEventListener('pointerdown',e=>{
  if(gesture){gesture.moved=true;suppressClick=true;return;}
  suppressClick=false;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 },true);
 document.addEventListener('pointermove',e=>{
  if(gesture && e.pointerId===gesture.id && Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)gesture.moved=true;
 },true);
 const finishGesture=(e:PointerEvent)=>{
  if(!gesture || e.pointerId!==gesture.id)return;
  if(gesture.moved || e.type==='pointercancel' || Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)suppressClick=true;
  gesture=null;
 };
 document.addEventListener('pointerup',finishGesture,true);
 document.addEventListener('pointercancel',finishGesture,true);
 frame.addEventListener('dragstart',e=>e.preventDefault());
 frame.addEventListener('click',e=>{
  const link=(e.target as Element).closest('a[href],button');
  if(suppressClick && e.detail!==0){e.preventDefault();e.stopImmediatePropagation();return;}
  if(!link)activate();
 },true);
}
