from playwright.sync_api import sync_playwright
import pathlib, os
url=os.getenv('BASE_URL','http://localhost:3001')
root=pathlib.Path(__file__).resolve().parents[1]
assets=root/'assets';assets.mkdir(exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url,wait_until='networkidle')
 page.get_by_role('heading',name='Intelligence overview').wait_for()
 page.screenshot(path=str(assets/'overview.png'),full_page=True)
 page.locator('a[href="#claims"]').click();page.locator('#claimText').fill('Earth has one natural satellite, the Moon.\nThe Mona Lisa was painted by Rembrandt.');page.locator('#verify').click();page.locator('#claimResults').get_by_text('Supported',exact=True).first.wait_for();page.locator('#claimResults').get_by_text('Contradicted',exact=True).first.wait_for()
 page.screenshot(path=str(assets/'claims.png'),full_page=True)
 page.locator('a[href="#forensics"]').click();page.locator('#demoImage').click();page.get_by_text('Mean RGB difference',exact=True).wait_for();page.locator('#heatView').click();page.screenshot(path=str(assets/'forensics.png'),full_page=True)
 page.locator('a[href="#news"]').click();page.locator('[data-save]').first.click()
 page.locator('a[href="#saved"]').click();assert page.locator('.article-card').count()==1
 page.locator('a[href="#history"]').click();assert page.locator('[data-report]').count()==1
 page.reload(wait_until='networkidle');assert page.locator('[data-report]').count()==1
 page.locator('a[href="#sentiment"]').click();page.locator('#sentExample').click();page.locator('#analyzeSentiment').click();page.get_by_text('Positive',exact=True).first.wait_for()
 page.locator('a[href="#health"]').click();page.get_by_text('API reachable',exact=False).wait_for()
 for route in ['comparison','trends','sources','evidence','feed','briefing','research','agents','models','settings','methodology']:
  page.goto(url+'/#'+route,wait_until='networkidle');assert page.locator('main h1').count()==1
 page.set_viewport_size({'width':390,'height':844});page.goto(url+'/#overview',wait_until='networkidle');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 page.screenshot(path=str(assets/'mobile.png'),full_page=True)
 assert not errors,errors
 browser.close()
print('Browser smoke checks passed: navigation, claim verification, image computation, persistence, sentiment, API, mobile.')
