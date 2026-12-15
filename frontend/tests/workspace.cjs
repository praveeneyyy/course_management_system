// Browser checks use synthetic network responses. The API repo tests real MongoDB.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN});
  try {
    for (const role of ['STUDENT','INSTRUCTOR','ADMIN']) {
      const page=await browser.newPage({viewport:{width:390,height:844}});
      page.setDefaultTimeout(8000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      const course={id:'unit',title:'Algorithms',description:'Trees',startDate:'2099-01-01T00:00:00Z',enrolledCount:0};
      const courses=role==='INSTRUCTOR'?[course]:Array.from({length:29},(_,i)=>({
        ...course, id:'CW27-'+(i+1), subject:i%2?'AI & ML':'Programming',
        title:i?'Foundations of data analysis '+(i+1):course.title,
        description:i?'Practice exploring data and explaining the results of experiments. '.repeat(4):course.description
      }));
      let created;
      await page.route('**/api/**',route=>{
        const path=new URL(route.request().url()).pathname;
        if (path.endsWith('/instructors') || path.endsWith('/register')) {
          created = route.request();
          return route.fulfill({status:201,json:{user:{email:'new@example.org',name:'New',role:role==='ADMIN'?'INSTRUCTOR':'STUDENT'},token:'signup'}});
        }
        const json=path.endsWith('/flashcard')?{question:'What is a tree?',answer:'A connected acyclic graph.'}:
          path.endsWith('/login')?{user:{role,name:'Test'},token:'fixture'}:
          path.endsWith('/my')?{enrollments:[]}:
          path.endsWith('/enrollments')?{students:[{enrollmentId:'1',name:'Learner',email:'user@example.org',enrolledAt:'2026-01-01T00:00:00Z'}]}:{courses};
        return route.fulfill({json});
      });
      await page.goto('http://127.0.0.1:4173');
      const click=name=>page.getByRole('button',{name,exact:true}).click();
      const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.equal(await page.locator('link[rel="icon"]').getAttribute('href'),'/coursework.svg');
      await page.waitForFunction(()=>document.querySelector('.brand img')?.naturalWidth > 0);
      if (role==='STUDENT') {
        await page.getByRole('link',{name:'Create account'}).click();
        await page.getByLabel('Full name').fill('New');
        assert.equal(await page.locator('[name="role"]').count(),0);
        assert.equal(await page.getByText(/instructor/i).count(),0);
        await page.getByLabel('Email address').fill('new@example.org');
        await page.locator('#pass').fill('test-only');
        await click('Create account');
        await page.waitForURL('**/student/dashboard');
        assert.equal('role' in created.postDataJSON(),false);
        await click('Sign out');
      }
      await page.getByLabel('Email address').fill('test@example.org');
      await page.locator('#pass').fill('test-only');
      await fits();
      await click('Sign in');
      if (role==='ADMIN') {
        await page.waitForURL('**/admin/dashboard');
        await page.getByLabel('Full name').fill('New');
        await page.getByLabel('Email address').fill('new@example.org');
        await page.getByLabel('Password').fill('test-only');
        await fits();
        await click('Add instructor');
        await page.getByRole('status').waitFor();
        assert.equal(created.headers().authorization,'Bearer fixture');
        assert.equal(await page.evaluate(()=>localStorage.getItem('token')),'fixture');
        await click('Sign out');
        await page.getByLabel('Email address').waitFor();
        assert.deepEqual(errors,[]);
        await page.close();
        continue;
      }
      await page.getByText('Algorithms',{exact:true}).waitFor();
      await fits();
      await page.getByRole('button',{name:'Flashcard',exact:true}).first().click();
      await page.getByText('What is a tree?',{exact:true}).waitFor();
      await click('Reveal answer');
      await page.getByText('A connected acyclic graph.').waitFor();
      await fits();
      if(role==='STUDENT'){
        await click('Next flashcard');
        await page.getByText('2 of 29').waitFor();
        await page.getByRole('button',{name:'Reveal answer'}).waitFor();
        await click('Previous flashcard');
      } else {
        await click('Show question');
      }
      await page.keyboard.press('Escape');
      await page.getByRole('searchbox').fill('missing');
      await click('Clear filters');
      if(role==='STUDENT'){
        assert.equal(await page.locator('article').count(),9);
        await click('Page 4');
        await page.getByText('28–29 of 29 courses').waitFor();
        await fits();
        await page.getByLabel('Subject',{exact:true}).selectOption({label:'Programming'});
        await page.getByText('1–9 of 15 courses').waitFor();
        await click('Clear filters');
        await page.setViewportSize({width:1440,height:900});
        const edges=await page.locator('article footer').evaluateAll(nodes=>nodes.slice(0,3).map(n=>n.getBoundingClientRect().top));
        assert.equal(new Set(edges).size,1);
        await click('Algorithms');
        await page.getByRole('dialog').getByRole('button',{name:'Enroll'}).click();
        await page.getByRole('dialog').getByRole('button',{name:'Enroll'}).click();
        await page.getByRole('status').waitFor();
      } else {
        await click('View roster');
        await page.getByText('Learner').waitFor();
        await fits();
        await click('Close');
        await click('Create course');
        await page.getByLabel('Title').waitFor();
        await click('Close');
      }
      await page.setViewportSize({width:1440,height:900});
      await fits();
      await click('Sign out');
      await page.getByLabel('Email address').waitFor();
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(role,'passed');
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode=1;});
