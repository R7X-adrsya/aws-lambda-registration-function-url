const byId=id=>document.getElementById(id);
let count=0;
const form=byId("register-form"), submit=byId("submit"), output=byId("json"), confirmation=byId("confirmation");
function endpoint(value){
  const u=new URL(value);
  if(u.protocol!=="https:" || !/^[a-z0-9]+\.lambda-url\.[a-z0-9-]+\.on\.aws$/i.test(u.hostname)
      || u.username || u.password || u.port || u.search || u.hash || u.pathname!=="/")
    throw new Error("Enter your own HTTPS AWS Lambda Function URL, with no additional path or query.");
  return u.href;
}
byId("sample").addEventListener("click",()=>{byId("name").value="Demo Student";byId("register-number").value="SBG001";});
byId("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(output.textContent);byId("copy").textContent="Copied";}catch{byId("copy").textContent="Select JSON to copy";}});
form.addEventListener("submit",async e=>{
  e.preventDefault();
  submit.disabled=true;
  byId("copy").disabled=true;
  byId("copy").textContent="Copy";
  confirmation.hidden=true;
  byId("status").className="state";
  byId("status").textContent="Invoking…";
  byId("message").textContent="Sending event to your Lambda Function URL…";
  output.textContent="Waiting for response…";
  byId("latency").textContent="—";
  try {
    const url=endpoint(byId("function-url").value.trim());
    const payload={name:byId("name").value,register_number:byId("register-number").value,event:byId("event").value};
    const start=performance.now();
    const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),credentials:"omit",redirect:"error",signal:AbortSignal.timeout(12000)});
    const result=await response.json();
    byId("latency").textContent=Math.round(performance.now()-start)+" ms";
    count++;
    byId("count").textContent=count;
    output.textContent=JSON.stringify(result,null,2);
    byId("copy").disabled=false;
    const success=response.ok && result.status==="Success";
    byId("status").textContent=success?"Success":"Rejected";
    byId("status").className="state "+(success?"success":"failed");
    byId("message").textContent=success?"Response received from AWS Lambda":(result.message||"HTTP "+response.status);
    if(success){
      confirmation.hidden=false;
      byId("registration-id").textContent=result.registration_id;
      byId("details").textContent=result.student_name+" · "+result.event;
    }
  }catch(err){
    byId("status").textContent="Error";
    byId("status").className="state failed";
    byId("message").textContent=err.message==="Failed to fetch"?"Connection failed. Check the Function URL, CORS settings, and public endpoint permissions.":err.message;
    output.textContent="No valid Lambda response received.";
  }finally{submit.disabled=false;}
});
