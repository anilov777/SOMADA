const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {demoCheckAccounts,browserLaunchOptions}=require('./demo-check-config.cjs');
const base=process.env.PROTOTYPE_URL||'http://localhost:3214';
const out=path.resolve(__dirname,'../artifacts/prototype');
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const server=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-p','3214','-H','localhost'],{cwd:path.resolve(__dirname,'..'),stdio:'ignore',windowsHide:true});
  for(let attempt=0;attempt<100;attempt++){try{if((await fetch(base)).ok)break;}catch{}if(attempt===99){server.kill();throw new Error('Test server unavailable.');}await new Promise(resolve=>setTimeout(resolve,100));}
  const browser=await chromium.launch(browserLaunchOptions);
  const errors=[];
  try{
    const contexts={};
    const accounts=demoCheckAccounts;
    for(const [role,[accountId,password]]of Object.entries(accounts)){const context=await browser.newContext({viewport:{width:1440,height:1000}});contexts[role]=context;assert.equal((await context.request.post(base+'/api/demo/login',{data:{accountId,password}})).status(),200,`${role} login`);}
    async function data(role){const response=await contexts[role].request.get(base+'/api/demo/operations');assert.equal(response.status(),200,await response.text());return response.json();}
    async function mutate(role,payload,status=200){const response=await contexts[role].request.post(base+'/api/demo/operations',{data:payload});assert.equal(response.status(),status,await response.text());return response.json();}
    async function decision(role,ref,value,remarks='',status=200){const response=await contexts[role].request.post(base+`/api/demo/requests/${ref}/decision`,{data:{decision:value,remarks}});assert.equal(response.status(),status,await response.text());return response.json();}
    const anon=await browser.newContext();assert.equal((await anon.request.get(base+'/api/demo/operations')).status(),401);
    let initial=await data('headlab');assert.ok(initial.slips.some(row=>row.status==='Ongoing'));
    assert.ok((await data('physics')).inventory.every(row=>row.laboratory==='physics'));
    await mutate('physics',{action:'issue',reference:'PROTOTYPE-APPROVED',items:[]},400);
    await mutate('classrep',{action:'task',laboratory:'circuits',activity:'Invalid',date:'2026-03-07'},403);
    await decision('dean','PROTOTYPE-FACULTY-REVIEW','Approved','',404);
    const faculty=await contexts.faculty.newPage();faculty.on('pageerror',error=>errors.push(error.message));
    await faculty.goto(base+'/dashboard/faculty/request-review');
    await faculty.getByRole('heading',{name:'Request Review',exact:true}).waitFor();
    const pending=faculty.locator('tr').filter({hasText:'PROTOTYPE-FACULTY-REVIEW'});
    await pending.getByRole('button',{name:'Review Request',exact:true}).click();
    await faculty.getByRole('button',{name:'Approve Request',exact:true}).click();
    await faculty.getByRole('button',{name:'Confirm Decision',exact:true}).click();
    await faculty.getByRole('heading',{name:'Approved by Faculty Demo',exact:true}).waitFor();
    await faculty.getByRole('button',{name:'Close review'}).click();
    await decision('faculty','PROTOTYPE-FACULTY-REVIEW','Approved','',409);
    await faculty.screenshot({path:path.join(out,'faculty-review-desktop.png'),fullPage:true});
    const staff=await contexts.circuits.newPage();staff.on('pageerror',error=>errors.push(error.message));
    await staff.goto(base+'/dashboard/circuits-laboratory/reservation-requests');
    const approved=staff.locator('tr').filter({hasText:'PROTOTYPE-APPROVED'});
    await approved.getByRole('button',{name:'Issue Items',exact:true}).click();
    await staff.getByRole('dialog').getByRole('heading',{name:'Issue Equipment & Materials',exact:true}).waitFor();
    await staff.screenshot({path:path.join(out,'issue-desktop.png')});
    await staff.getByRole('button',{name:'Confirm Issue',exact:true}).click();
    await staff.getByRole('dialog').waitFor({state:'hidden'});
    const afterIssue=await data('headlab');const slip=afterIssue.slips.find(row=>row.reservation==='PROTOTYPE-APPROVED');assert.equal(slip.status,'Ongoing');
    assert.equal(initial.inventory.find(row=>row.catalogId==='breadboard').stock-afterIssue.inventory.find(row=>row.catalogId==='breadboard').stock,2);
    await mutate('circuits',{action:'issue',reference:'PROTOTYPE-APPROVED',items:[]},400);
    const bad=slip.items.map(item=>({...item,returned:item.issued+1,broken:0,lost:0,consumed:0}));
    await mutate('circuits',{action:'return',id:slip.id,items:bad},400);
    assert.deepEqual((await data('headlab')).inventory,afterIssue.inventory,'Invalid return preserves stock');
    await staff.goto(base+'/dashboard/circuits-laboratory/borrowing-slip-records');
    await staff.locator('tr').filter({hasText:slip.id}).getByRole('button',{name:'Process Return'}).click();
    await staff.getByLabel('Breadboard returned',{exact:true}).fill('1');
    await staff.getByLabel('Breadboard broken',{exact:true}).fill('1');
    await staff.setViewportSize({width:390,height:900});
    assert.equal(await staff.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.equal(await staff.getByRole('dialog').locator('.proto-return-table').evaluate(element=>element.scrollWidth<=element.clientWidth),true,'Mobile return fields fit without horizontal clipping');
    await staff.screenshot({path:path.join(out,'return-mobile.png')});
    await staff.getByRole('button',{name:'Confirm Return',exact:true}).click();
    await staff.getByRole('dialog').waitFor({state:'hidden'});
    let afterReturn=await data('headlab');assert.equal(afterReturn.slips.find(row=>row.id===slip.id).status,'Completed');
    assert.equal(afterReturn.inventory.find(row=>row.catalogId==='breadboard').stock,afterIssue.inventory.find(row=>row.catalogId==='breadboard').stock+1);
    await mutate('circuits',{action:'return',id:slip.id,items:bad},400);
    const head=await contexts.headlab.newPage();head.on('pageerror',error=>errors.push(error.message));
    await head.goto(base+'/dashboard/head-laboratory/clearance-management');
    await head.getByRole('button',{name:'Create Clearance',exact:true}).click();
    await head.getByLabel('Accountable student').selectOption(slip.students[0].studentId);
    await head.getByLabel('Review notes',{exact:true}).fill('Damaged during the experiment. Review before settlement.');
    await head.getByRole('button',{name:'Save Record',exact:true}).click();
    await head.getByRole('dialog').waitFor({state:'hidden'});
    const clearance=(await data('headlab')).clearances[0];assert.equal(clearance.student.studentId,slip.students[0].studentId);
    assert.equal((await data('headlab')).slips.find(row=>row.id===slip.id).status,'Completed','Open clearance does not reopen completed borrowing');
    assert.ok((await data('classrep')).clearances.some(row=>row.id===clearance.id));
    await mutate('circuits',{action:'settle',id:clearance.id,status:'Cleared',notes:'Unauthorized'},400);
    await head.getByRole('button',{name:'Record Settlement',exact:true}).click();
    await head.getByLabel('Settlement evidence / remarks',{exact:true}).fill('Replacement checked and accepted by Head Laboratory.');
    await head.getByRole('button',{name:'Confirm Settlement',exact:true}).click();
    await head.getByRole('dialog').waitFor({state:'hidden'});
    assert.equal((await data('classrep')).clearances.find(row=>row.id===clearance.id).status,'Cleared');
    assert.equal((await data('headlab')).requests.find(row=>row.reference===slip.reservation).status,'Completed','Clearance settlement preserves completed reservation');
    await mutate('circuits',{action:'disposal',laboratory:'circuits',inventoryId:slip.items[0].inventoryId,slipId:slip.id,quantity:1,reason:'Irreparable broken board',hazardous:true,confirmedUnrepairable:true});
    await mutate('circuits',{action:'disposal',laboratory:'circuits',inventoryId:slip.items[0].inventoryId,slipId:slip.id,quantity:1,reason:'Repeat',hazardous:false,confirmedUnrepairable:true},400);
    const beforeRemovedActions=await data('headlab');
    assert.equal(Object.hasOwn(beforeRemovedActions,'tasks'),false,'Removed records are absent from the API');
    await mutate('headlab',{action:'task',laboratory:'physics',activity:'Removed feature',date:'2026-03-10'},400);
    await mutate('headlab',{action:'task-status',id:'task-1',status:'Completed'},400);
    assert.deepEqual(await data('headlab'),beforeRemovedActions,'Removed actions cannot change laboratory records');
    await head.goto(base+'/dashboard/head-laboratory/overview');
    assert.equal(await head.getByRole('link',{name:'Daily Tasks',exact:true}).count(),0);
    assert.equal(await head.getByText('Daily Tasks',{exact:true}).count(),0);
    const removedRoute=await head.goto(base+'/dashboard/head-laboratory/daily-tasks');
    assert.equal(removedRoute.status(),404,'Removed page is unavailable');
    const ref='PROTOTYPE-FACULTY-REVIEW';
    const change=(payload)=>contexts.classrep.request.post(base+`/api/demo/requests/${ref}/change`,{data:payload});
    const old=(await data('classrep')).requests.find(row=>row.reference===ref);
    assert.equal((await change({action:'reschedule',schedule:{...old.snapshot.schedule,startTime:'18:20',endTime:'17:20'}})).status(),400);
    assert.deepEqual((await data('classrep')).requests.find(row=>row.reference===ref).snapshot.schedule,old.snapshot.schedule);
    assert.equal((await change({action:'reschedule',schedule:{...old.snapshot.schedule,date:'2026-03-20',startTime:'17:20',endTime:'18:20'}})).status(),200);
    assert.equal((await data('classrep')).requests.find(row=>row.reference===ref).status,'Pending Faculty Approval');
    assert.equal((await change({action:'cancel'})).status(),200);
    const schedule=await (await contexts.classrep.request.get(base+'/api/demo/schedule')).json();assert.ok(!schedule.reservations.some(row=>row.reference===ref));
    const routes={headlab:['overview','account-management','schedule-management','inventory-overview','reservation-requests','borrowing-returns','clearance-management','physics-logs','circuits-logs','waste-disposal','notifications','profile'],faculty:['','service-request','request-review','schedule','reservation-status','borrowing-slips','notifications','profile'],classrep:['','service-request','my-reservations','borrowing-slips','clearance-status','schedule','notifications','profile'],dean:['','request-review','decision-history','profile'],physics:['','manage-inventory','borrowing-slip-records','reservation-requests','laboratory-records','waste-disposal','profile'],circuits:['','manage-inventory','borrowing-slip-records','reservation-requests','laboratory-records','waste-disposal','profile']};
    const names={headlab:'head-laboratory',faculty:'faculty',classrep:'classrep',dean:'dean',physics:'physics-laboratory',circuits:'circuits-laboratory'};
    for(const [role,sections]of Object.entries(routes)){
      const page=await contexts[role].newPage();page.on('pageerror',error=>errors.push(`${role}: ${error.message}`));
      for(const section of sections){const response=await page.goto(`${base}/dashboard/${names[role]}${section?'/'+section:''}`);assert.equal(response.status(),200,`${role}/${section}`);await page.locator('main h1, main h2, main .account-panel').first().waitFor();await page.waitForTimeout(100);assert.ok((await page.locator('main').innerText()).length>60,`${role}/${section} content`);if(role==='faculty'&&section==='schedule')assert.equal(await page.getByRole('button',{name:'Add Official Time'}).count(),0);}
      await page.close();
    }
    for(const [role,route,file]of [['headlab','head-laboratory/overview','head-dashboard'],['headlab','head-laboratory/circuits-logs','usage-log'],['headlab','head-laboratory/waste-disposal','disposal'],['classrep','classrep/clearance-status','student-clearance'],['classrep','classrep/my-reservations','reservations']]){
      const page=await contexts[role].newPage();await page.goto(base+'/dashboard/'+route);await page.getByRole('button',{name:'Refresh Data',exact:true}).or(page.getByRole('button',{name:'Refresh',exact:true})).waitFor();
      for(const width of [320,390,768,1440,2560]){await page.setViewportSize({width,height:1000});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${route} fits ${width}`);if(width===390||width===1440)await page.screenshot({path:path.join(out,`${file}-${width}.png`),fullPage:true});}
      await page.close();
    }
    const managed=(await (await contexts.headlab.request.get(base+'/api/demo/accounts')).json()).accounts;
    const template=managed.find(row=>row.role==='faculty');
    const createdResponse=await contexts.headlab.request.post(base+'/api/demo/accounts',{data:{account:{...template,id:undefined,firstName:'Prototype',lastName:'Verification',email:'prototype.verification@nu-fairview.edu.ph',status:'active'}}});
    assert.equal(createdResponse.status(),200,await createdResponse.text());
    const created=await createdResponse.json();assert.ok(created.credential.password);
    const newUser=await browser.newContext();assert.equal((await newUser.request.post(base+'/api/demo/login',{data:created.credential})).status(),200);
    const duplicate=await contexts.headlab.request.post(base+'/api/demo/accounts',{data:{account:{...created.account,id:undefined}}});assert.equal(duplicate.status(),400);
    assert.equal((await contexts.headlab.request.post(base+'/api/demo/accounts',{data:{account:{...created.account,status:'inactive'}}})).status(),200);
    assert.equal((await newUser.request.get(base+'/api/demo/session')).status(),401);
    assert.equal((await newUser.request.post(base+'/api/demo/login',{data:created.credential})).status(),401);
    assert.equal((await contexts.headlab.request.post(base+'/api/demo/accounts',{data:{action:'delete',id:created.account.id}})).status(),200);
    assert.deepEqual(errors,[],'No browser runtime errors');
    console.log('PASS: six-role routes, Faculty approval, issue/return stock, invalid transaction rollback, clearance visibility/settlement, scoped disposal, removed-feature rejection, reschedule/cancel and responsive screens.');
  }finally{await browser.close();server.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
