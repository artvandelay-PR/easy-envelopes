import asyncio,json
from playwright.async_api import async_playwright
OLD={"app":"easy-envelopes","v":2,"people":[
 {"id":"a","name":"Mr. and Mrs. Tom Baker","name2":"","street":"12 Orchard Street","street2":"","city":"Maple Falls","state":"OH","zip":"44001","country":"","groups":["Family"],"notes":"","mailed":"","ok":"mr. and mrs. tom baker|12 orchard street|maple falls, oh 44001"},
 {"id":"b","name":"Mr. & Mrs. Smith","name2":"","street":"1 Oak St","street2":"","city":"Dayton","state":"OH","zip":"45402","country":"","groups":[],"notes":"","mailed":""},
 {"id":"c","name":"Father Joe Kelly","name2":"","street":"220 Church Street","street2":"","city":"Dayton","state":"OH","zip":"45402","country":"","groups":[],"notes":"","mailed":""},
 {"id":"d","name":"Mr. Al Dunn","name2":"","street":"9 Elm","street2":"","city":"Dayton","state":"OH","zip":"45402","country":"","groups":[],"notes":"","mailed":"","asis":["Mr. Al Dunn","c/o Bob","Back Barn","9 Elm","Dayton, OH 45402"]}],
 "senders":[{"id":"s","name":"Mr. Ed Hart","name2":"","street":"5 Elm St","street2":"","city":"Dayton","state":"OH","zip":"45402","country":"","groups":[],"notes":"","label":""}],"pics":[],"mine":[],"hearts":[],"set":{"sender":"s","size":"a7","tested":True}}
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':1366,'height':768});g=await c.new_page();g.on('pageerror',lambda e:print('ERR',e));J=g.evaluate
    await g.add_init_script("window.prints=[];window.print=()=>prints.push([...document.querySelectorAll('#sheet .pg')].map(x=>x.innerText.split('\\n').slice(0,3).join('/')))")
    U='file:///home/claude/easy-envelopes/public/index.html';await g.goto(U)
    await J("o=>localStorage.setItem('easy-envelopes-v1',JSON.stringify(o))",OLD);await g.reload();await g.wait_for_timeout(500)
    for n in ['Mr. and Mrs. Tom Baker','MR & MRS TOM BAKER','Mr.&Mrs. Tom Baker','Mr. Tom and Mrs. Linda Baker','Dr. and Mrs. Tom Baker','Mr. and Dr. Tom Baker','Miss Ann Lee','Missy Baker','Mrs. Smith','Mr. and Mrs.','Mr/Mrs Tom Baker','M/M Tom Baker','Mrs Baker, Ann','Baker, Mr. and Mrs. Tom','Mr. & Mrs. Baker, Tom','Ms. Pac Man','The Miller Family','Mister Rogers','']:
        print(n.ljust(32),await J("n=>JSON.stringify(splitName(flipName(n)))",n))
    print('people',await J("JSON.stringify(db.people.map(p=>[lines(p).slice(0,2),p.ti,p.ok===sigOf(p)]))"));print('sender',await J('lines(me())[0]'),'size',await J('size().code'))
    await g.click('[data-tab=people]');await g.click('[data-id=a][data-a=who]');await g.click('[data-a=edit][data-id=a]');await g.wait_for_timeout(200);await g.screenshot(path='/tmp/n1.png');print('dlg',await g.input_value('#f-ti'),await g.input_value('#f-name'),await g.locator('#f-ti option').all_inner_texts())
    await g.select_option('#f-ti','Mr. and Mrs.');await g.click('dialog [data-ok]');print('picked title',await J("lines(byId('a'))[0]"),await g.locator('dialog').count())
    async def edit(i,f):
        await J(f"dPerson(byId('{i}'))");await f();await g.click('dialog [data-ok]');await g.wait_for_timeout(100)
        if await g.locator('dialog').count():await g.click('dialog [data-ok]')
        return await J(f"JSON.stringify([lines(byId('{i}'))[0],byId('{i}').ti,byId('{i}').tv])")
    print('off again',await edit('a',lambda:g.select_option('#f-ti','')));print('typed in',await edit('a',lambda:g.fill('#f-name','Mrs. Linda Baker')));print('untouched',await edit('a',lambda:g.fill('#f-zip','44001')))
    print('smith no title',await edit('b',lambda:g.select_option('#f-ti','')));
    # typing on the envelope
    await g.click('[data-id=c][data-a=who]');await J("openEd('to')");await g.fill('#edt','Mr. and Mrs. Joe Kelly\n220 Church Street\nDayton, OH 45402');await g.click('[data-a=edsave]');print('typed on envelope',await J("JSON.stringify([lines(byId('c'))[0],byId('c').tv,byId('c').name])"))
    await J("openEd('to')");await g.fill('#edt','Joe Kelly\n220 Church Street\nDayton, OH 45402');await g.click('[data-a=edsave]');print('rubbed out',await J("JSON.stringify([lines(byId('c'))[0],byId('c').tv,byId('c').ti])"))
    # setting
    await J("ui.tab='help';ui.open.list=true;draw()");await g.click('[data-set=titles]');print('all on',await J("JSON.stringify(db.people.map(p=>lines(p).slice(0,2)))"));await g.wait_for_timeout(100);await g.screenshot(path='/tmp/n2.png')
    print('Al',await J("JSON.stringify([sigOf(byId('d'))])"));await g.click('[data-set=titles]')
    await g.reload();await g.wait_for_timeout(300);print('reload',await J("JSON.stringify(db.people.map(p=>lines(p)[0]))"))
    # import with a title column, and re-import
    csv='Title,First Name,Last Name,Spouse,Street,City,State,Zip\nMr. and Mrs.,Tom,Fox,,1 A St,Dayton,OH,45402\nMr. & Mrs.,Al,Gray,Sue,2 B St,Dayton,OH,45402\nMrs.,,Stone,,3 C St,Dayton,OH,45402\nMr.,,Stone,,4 D St,Dayton,OH,45402\nDr.,Ed,Wu,,5 E St,Dayton,OH,45402\n'
    open('/tmp/im.csv','w').write(csv)
    async def imp():
        await J("dImport()");await g.set_input_files('#ifile','/tmp/im.csv');await g.wait_for_timeout(400)
    await imp();await g.screenshot(path='/tmp/n3.png');print('rows',await J("[...document.querySelectorAll('.tbl tbody tr')].map(r=>r.children[1].textContent).join(' | ')"));await g.check('#rvt');print('rows',await J("[...document.querySelectorAll('.tbl tbody tr')].map(r=>r.children[1].textContent).join(' | ')"));await g.uncheck('#rvt');await g.click('[data-add]');await g.wait_for_timeout(200)
    print('added',await J("db.people.length"));await imp();print('again:',(await g.inner_text('#rv'))[:230].replace('\n',' '));await g.click('dialog [data-x]')
    async with g.expect_download() as d: await J("ACT.csv?ACT.csv():0") if await J("typeof ACT!=='undefined'") else await J("(()=>{ui.tab='help';ui.open.list=true;draw();document.querySelector('[data-a=csv]').click()})()")
    print(open(await (await d.value).path()).read()[:420])
    # sizes
    await J("ui.tab='people';draw()");await g.click('#size');await g.wait_for_timeout(200);await g.screenshot(path='/tmp/n4.png');await g.click('[data-z=a10]');print('size',await J('JSON.stringify(size())'),await g.inner_text('#size'),await J('document.activeElement.id'));await g.screenshot(path='/tmp/n5.png')
    await g.click('[data-a=who]');await g.click('[data-a=print]');await g.wait_for_timeout(200);print(await g.inner_text('dialog h2'))
    await g.click('dialog [data-x]') if await g.locator('dialog [data-x]').count() else None
    await g.click('[data-tab=themes]');await g.screenshot(path='/tmp/n6.png')
    await J("ui.tab='cards';draw()");await J("openCard(CARDS[5])");await J("document.querySelector('[data-a=cenv]').click()");await g.wait_for_timeout(300);print('card keeps a10',await J('size().code'));await g.click('#size');await g.wait_for_timeout(200);await g.screenshot(path='/tmp/n7.png');await g.click('[data-z=a2]');await g.click('[data-a=cenvback]');await J("document.querySelector('[data-a=cenv]').click()");print('too small goes to',await J('size().code'))
    await g.click('#size');await g.wait_for_timeout(150);await g.screenshot(path='/tmp/n0.png');await g.click('[data-own]');await g.fill('#f-w','8');await g.fill('#f-h','5');await g.click('dialog [data-ok]');await g.wait_for_timeout(200);print(await g.inner_text('#size'))
    await J("db.set.zoom=1.4;document.querySelector('[data-tab=help]').click()");await g.click('[data-a=zoom][data-v="1.4"]');await g.click('[data-tab=people]');await g.set_viewport_size({'width':1024,'height':700});await g.wait_for_timeout(300);await g.screenshot(path='/tmp/n8.png');await g.click('#size');await g.wait_for_timeout(200);await g.screenshot(path='/tmp/n9.png')
    await b.close()
asyncio.run(m())
