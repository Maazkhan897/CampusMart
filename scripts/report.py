
from pathlib import Path
import json
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from xml.sax.saxutils import escape
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'deliverables';OUT.mkdir(exist_ok=True)
C=canvas.Canvas(str(OUT/'CampusMart Technical Report.pdf'),pagesize=A4)
W,H=A4; GREEN=colors.HexColor('#164b38'); DARK=colors.HexColor('#172a24'); LIGHT=colors.HexColor('#e8efe9')
page=0;y=0
style=ParagraphStyle('body',fontName='Helvetica',fontSize=11,leading=16,textColor=DARK)
def header(title,subtitle=''):
 global page,y
 page+=1;C.setFillColor(GREEN);C.rect(0,H-92,W,92,fill=1,stroke=0);C.setFillColor(colors.white);C.setFont('Helvetica-Bold',23);C.drawString(42,H-47,title);C.setFont('Helvetica',10);C.drawString(42,H-67,subtitle or 'CampusMart  |  CSC337 Advanced Web Technologies');y=H-122
def body(text):
 global y
 p=Paragraph(escape(text),style);_,h=p.wrap(W-84,600);p.drawOn(C,42,y-h);y-=h+12
def project_link(url):
 global y
 p=Paragraph(f'GitHub repository: <link href="{escape(url)}" color="#164b38"><u>{escape(url)}</u></link>',style);_,h=p.wrap(W-84,600);p.drawOn(C,42,y-h);y-=h+12
def sub(text):
 global y
 C.setFillColor(GREEN);C.setFont('Helvetica-Bold',14);C.drawString(42,y,text);y-=23
def table(data,widths):
 global y
 small=ParagraphStyle('small',fontSize=9,leading=12,textColor=DARK)
 cells=[[Paragraph(escape(str(v)),small) for v in row] for row in data]
 t=Table(cells,colWidths=widths);t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),LIGHT),('VALIGN',(0,0),(-1,-1),'TOP'),('GRID',(0,0),(-1,-1),.3,colors.HexColor('#cbd7ce')),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7)]));_,h=t.wrap(W-84,700);t.drawOn(C,42,y-h);y-=h+14
def image(name,height=255):
 global y
 path=ROOT/'evidence'/name
 if not path.exists():return
 im=ImageReader(str(path));iw,ih=im.getSize();scale=min((W-84)/iw,height/ih);C.drawImage(im,42,y-ih*scale,iw*scale,ih*scale);y-=ih*scale+14
def end():
 C.setFillColor(GREEN);C.setFont('Helvetica',9);C.drawString(42,30,'COMSATS University Islamabad  |  Department of Computer Science');C.drawRightString(W-42,30,str(page));C.showPage()
header('CampusMart','Technical report  |  BAI-6 semester project')
sub('Multi-vendor campus marketplace')
body('A full-stack marketplace for student-run shops, campus societies, buyers and platform administrators. The implementation combines Next.js 16 App Router, TypeScript, PostgreSQL, Drizzle, and server actions.')
image('home.png',230)
sub('Submission details')
body('Course: AWT (CSC337) | Section: BAI-6 | COMSATS University Islamabad')
table([['Team member','Registration number'],['Maaz Khan','SP24-BAI-024'],['Muhammad Hamza Habib','SP24-BAI-034'],['Shafi Azam','SP24-BAI-047']],[310,201])
body('Submitted to: __________________________')
project_link('https://github.com/Maazkhan897/CampusMart')
body('AI declaration: substantial implementation, tests and this report were generated with Codex assistance. The team must review the source and be able to explain the logic during the viva.')
end()
header('01  Scope and requirements')
body('Visitors discover vendors and products, use search, browse categories and consult the help centre. Buyers create accounts, save items, reserve stock atomically, track orders and review completed purchases. Vendors edit their storefront, maintain listings, upload photos and process reservations. Administrators approve or suspend vendors and moderate content.')
table([['Milestone','Implementation'],['M1 Routing','App Router, nested areas, route groups, dynamic and catch-all routes, layouts, template, skeletons and errors.'],['M2 Data','PostgreSQL migrations and seed, cached data, static help, ISR, streaming, metadata and JSON-LD.'],['M3 Features','Hashed authentication, role and ownership checks, server actions, image validation, transactions.'],['M4 Quality','Query plans, cursor pagination, tests, monitoring, local production build, deployment configuration.']],[105,406])
sub('Core scenarios')
body('A guest who reserves a product is sent to login with an internal next path. A vendor price edit invalidates product caches. A conditional stock update ensures only one buyer can claim the last item. Buyer order detail queries include the buyer identifier in the WHERE clause.')
body('Production deployment, team-specific contributions and any performance measurements absent from the evidence directory remain outstanding. Local verification cannot establish a public deployment or team contribution history.')
end()
header('02  System architecture')
# architecture boxes
def box(x,yy,w,h,text):
 C.setFillColor(LIGHT);C.roundRect(x,yy,w,h,8,fill=1,stroke=0);C.setFillColor(DARK);C.setFont('Helvetica-Bold',10);C.drawCentredString(x+w/2,yy+h/2-3,text)
def line(x1,y1,x2,y2):
 C.setStrokeColor(GREEN);C.setLineWidth(1.5);C.line(x1,y1,x2,y2)
box(165,630,265,46,'Browser: UI and client components');line(298,630,298,600)
box(165,554,265,46,'Next.js App Router / Proxy');line(298,554,298,526)
box(45,480,155,46,'Server components');box(220,480,155,46,'Server actions');box(395,480,155,46,'Route handlers')
for xx in [122,298,472]:line(298,554,xx,526)
box(45,387,230,48,'PostgreSQL / Drizzle / Pool');box(320,387,230,48,'Local uploads volume')
for xx in [122,298,472]:line(xx,480,160,435)
line(298,480,435,435)
y=355
body('The browser renders streamed React Server Components and small client islands. Read operations query the data layer directly; stock polling and search suggestions use route handlers because browser code cannot directly access PostgreSQL.')
body('Server Actions validate inputs, resolve the signed token from cookies, query the authenticated account and execute parameterized SQL. PostgreSQL constraints enforce integrity. The local uploads volume stores validated images, while the image route serves files for Next Image.')
body('The process-scoped connection pool has a maximum of five connections and reuses idle connections. In a multi-instance deployment, a managed pooler or pooled connection string prevents every serverless instance from exhausting database connections.')
end()
header('03  Routing and layouts')
table([['app/ branch','Routes'],['(marketing)','/ ; /help/[[...slug]]'],['(shop)','/products ; /products/[id] ; /categories/[...path] ; /vendors ; /vendors/[slug]'],['(auth)','/login ; /register'],['account','/account ; /account/orders ; /account/orders/[orderId] ; /account/wishlist'],['vendor','/vendor/dashboard ; /vendor/products ; /vendor/products/new ; /vendor/products/[id]/edit ; /vendor/orders ; products/_components'],['admin','/admin ; /admin/vendors ; /admin/reports'],['api','/api/products ; /api/products/[id]/stock ; /api/revalidate ; /api/health ; /api/uploads/[file]'],['Root','layout.tsx, loading.tsx, error.tsx, global-error.tsx, not-found.tsx, robots.ts, sitemap.ts']],[115,396])
body('Route groups share layouts without appearing in URLs. Marketing and shop use the navigation, search and footer. Auth has a compact centered form. Each protected section contains a persistent role-specific sidebar. The shop template remounts on navigation for an entry animation; a persistent layout would keep the animation wrapper mounted.')
body('Segment loading files display skeleton cards, error boundaries expose a retry button and not-found files render accessible missing-resource pages. The root layout declares the metadata title template and a locally hosted Inter font.')
end()
header('Application folder tree')
body('The listing below records every file in src/app at submission time. Folder paths are relative to src/app, and route groups appear in parentheses.')
files=(ROOT/'evidence/app-tree.txt').read_text(encoding='utf-8').splitlines()
columns=[files[:(len(files)+1)//2],files[(len(files)+1)//2:]]
C.setFont('Courier',7.4);C.setFillColor(DARK)
for col, names in enumerate(columns):
 for i,name in enumerate(names):
  C.drawString(42+col*258,y-i*12,name)
y-=max(map(len,columns))*12+14
body('The full source folder structure is also available in evidence/app-tree.txt. Route-specific error, loading and not-found files are included in this listing.')
end()
header('04  Rendering and caching')
table([['Route','Strategy and justification'],['Home; vendor detail','60-second cached server data and prerendered pages. Public content is SEO friendly and can tolerate a brief freshness window.'],['Catalogue; product detail','Cached catalogue and product queries tagged products/product:id. Query parameters and reviews stream through request-time boundaries. Immediate tag updates after edits keep pricing fresh.'],['Category catch-all','Top-level params generated at build; deeper paths generated on request. Category results reuse the same timed catalogue cache.'],['Help','All known article paths are generated at build. Static informational content minimizes requests and supports indexing.'],['Protected areas','Cookie-dependent SSR data is resolved for each request. Cache Components emits a reusable shell, while the private data streams dynamically and is never shared.'],['Stock','Client component fetches a no-store route every four seconds. This gives fresh stock without rebuilding the product page.'],['Reviews','Suspense boundary and connection() force request-time rendering. The product shell can appear before reviews.']],[132,379])
body('Next.js 16 Cache Components implements Partial Prerendering. The build identifies static, partial and dynamic outputs rather than using legacy route-level ISR labels. Public cached functions specify stale/revalidate 60 seconds and expiry 3600 seconds.')
end()
header('Build output evidence')
image('build-route-matrix.png',600)
body('The production build succeeded with all 48 prerender tasks completing. Static and partial-prerender symbols in this route matrix reflect the rendering strategies described on the preceding page.')
end()
header('05  Server and client boundaries')
table([['Client component','Reason'],['Nav','Reads usePathname to highlight active links and set aria-current.'],['Search','Reads router and search params; debounces suggestions and URL updates without history spam.'],['Suggestions','Dynamically imported on search focus; browser fetch and state handle suggestions.'],['ActionForm','useActionState handles pending state and displays validation errors/success from server actions.'],['LiveStock','Polling and state updates require browser effects and timers.'],['Error and global error','Error boundary reset requires client-side event handling.']],[140,371])
body('Pages and layouts remain Server Components. Product grids, vendor tables, help content and dashboards render on the server. Client components receive only serializable props or references to server actions.')
sub('Search and SEO')
body('Product pages provide product-specific titles, descriptions, Open Graph images and JSON-LD Product offers. Vendor and category metadata are generated from their records. Robots and sitemap routes expose the public paths and discourage indexing protected areas. Form controls use labels and keyboard-visible focus, and image elements include alt text.')
sub('Redirects versus rewrites')
body('/shop/:id and /old-help/:path* are permanent redirects since the canonical page URLs changed. /s/:slug is a rewrite so the short storefront URL remains visible while the server renders the full vendor page.')
end()
header('06  Relational data design')
# ER diagram compact
nodes={'users':(44,640),'vendors':(218,640),'categories':(392,640),'orders':(44,550),'products':(218,550),'product_images':(392,550),'order_items':(44,460),'reviews':(218,460),'wishlist_items':(392,460)}
edges=[('users','vendors'),('users','orders'),('vendors','products'),('categories','products'),('products','product_images'),('orders','order_items'),('products','order_items'),('products','reviews'),('users','reviews'),('products','wishlist_items'),('users','wishlist_items')]
for a,b in edges:
 x1,y1=nodes[a];x2,y2=nodes[b];line(x1+70,y1+20,x2+70,y2+20)
for n,(x,yy) in nodes.items():box(x,yy,140,40,n)
y=430
body('Primary keys are integer identities. Email and vendor slug are unique. Categories form a self-referential hierarchy using parent_id and unique path. Products belong to one vendor and category. Product images belong to products.')
body('Orders belong to buyers and order_items snapshot quantity and unit price. Reviews enforce unique (product_id,user_id), while wishlist_items uses a composite primary key. All money uses integer minor units and stock has a nonnegative CHECK constraint. login_attempts records per-email throttling windows.')
body('Seed: 500 users, 50 vendors, 2,000 products, 5,000 orders, 5,000 items and 100 reviews. The development accounts and sample orders are synthetic.')
end()
header('07  Query optimization')
table([['Index','Purpose'],['products_category_price','Partial published index supports category/price tuple ordering.'],['products_price','Partial published index supports global price sorting.'],['products_vendor','Supports vendor-owned listings and product joins.'],['orders_buyer_date','Buyer history filtering and recent-order ordering.'],['items_product; items_order','Order-product joins and order detail lookup.'],['images_product','First image and ordered gallery lookup.'],['categories_parent','Category hierarchy lookup.'],['wishlist_product; reviews_user','Reverse FK lookup and deletion checks.']],[172,339])
body('The benchmark temporarily drops each tested index inside a transaction, runs EXPLAIN ANALYZE with BUFFERS, rolls back the index drop and measures the indexed plan. Raw plans are included in evidence/query-plans.txt.')
table([['Query','Before ms','After ms','Observation'],['Category/price','0.382','0.383','Fewer buffers (8 to 5); similar timing'],['Buyer orders','0.602','0.129','Sequential to bitmap index scan'],['Vendor products','0.316','0.311','47 to 6 shared buffers'],['Deep pagination','1.681','0.048','OFFSET 1800 vs keyset']],[140,82,82,207])
body('Timings are single-run local measurements and are sensitive to cache warmth and dataset size. The larger cost reductions and buffer counts show the access-path improvements.')
end()
header('Execution plan and N+1 evidence')
body('Selected lines from actual EXPLAIN (ANALYZE, BUFFERS) results are reproduced below. The complete unabridged execution plans are supplied in evidence/query-plans.txt.')
table([['Query','Before index','After index'],
['Category and price','Index Scan using products_price; Rows Removed by Filter: 96; Buffers: shared hit=8; Execution Time: 0.382 ms','Index Only Scan using products_category_price; Index Cond: (category_id = 2); Buffers: shared hit=5; Execution Time: 0.383 ms'],
['Buyer orders','Seq Scan on orders; Rows Removed by Filter: 4988; Buffers: shared hit=37; Execution Time: 0.602 ms','Bitmap Index Scan on orders_buyer_date; Bitmap Heap Scan; Buffers: shared hit=14; Execution Time: 0.129 ms'],
['Vendor products','Seq Scan on products; Rows Removed by Filter: 1960; Buffers: shared hit=47; Execution Time: 0.316 ms','Index Only Scan using products_vendor; Index Cond: (vendor_id = 10); Buffers: shared hit=6; Execution Time: 0.311 ms']],[87,212,212])
sub('Deep pagination')
body('OFFSET 1800 LIMIT 20 scanned 1,820 index rows (49 shared buffers, 1.681 ms). The cursor query WHERE id > 1800 LIMIT 20 scanned 20 rows (4 shared buffers, 0.048 ms). This is a measured improvement of about 35 times for this test.')
sub('N+1 analysis')
body('The baseline catalogue retrieved 20 products in one query, then requested the vendor name and average review rating separately per product, for 41 total queries. Replacing these lookups with joins to vendors and preaggregated reviews produced the same information in one query, a reduction of 40 database round trips. The actual benchmark prints: N+1: 41 queries; joined query: 1.')
end()
header('08  Full-stack workflow and security')
body('Registration validates email, name, password and an allowed role; vendor accounts begin pending. Passwords are hashed using bcrypt. A signed expiring JWT is stored in an HttpOnly SameSite=Lax cookie. Secure is enabled for production HTTPS URLs. Login is limited to ten attempts per email in a fifteen-minute window.')
body('Proxy verifies the signed session before protected routes. Each private server page and each mutation resolves the user and checks role. Vendor edits scope queries to vendor ownership; buyer orders scope lookups to buyer_id. A guessed order is also checked in the proxy, which returns HTTP 404 before streaming if ownership fails. The server component independently checks ownership.')
body('Reservations run inside one PostgreSQL transaction. The UPDATE uses a stock >= requested quantity condition, checks the affected row count and snapshots the returned price. A successful update creates an order and item; failure is rolled back. Concurrent updates serialize against the row so only one can decrement the last unit.')
body('Review creation checks for a completed order and a unique buyer/product record. The revalidation API uses a secret header and timing-safe comparison, and validates permitted tags and paths. Product image upload validates size, number, MIME type and signature before storage.')
image('demo/09-stock-conflict.png',180)
end()
header('09  Testing and browser evidence')
body('Unit tests: 13 assertions cover email normalization, invalid email and password, registration role restriction, redirect safety, quantity bounds, positive IDs, currency formatting and negative stock. Two Playwright tests pass. The first exercises registration, browsing, reservation and private order detail. The second exercises vendor approval, photo upload, wishlist, fulfilment, review, cancellation with stock restoration and admin moderation.')
body('Concurrency script demonstrated attempts [true, false] with remaining stock zero. The browser demonstration script exercises guest login return, vendor price edit, cache invalidation and concurrent reservations using separate browser contexts.')
sc=ROOT/'evidence/scenario-results.txt'
if sc.exists():
 for line in sc.read_text().splitlines():body(line)
image('demo/08-successful-reservation.png',145)
image('demo/10-ownership-404.png',125)
end()
header('10  Front-end performance and delivery')
results=[['Page','Perf','SEO','A11y','LCP','CLS']]
for name in ['home','product','catalogue']:
 p=ROOT/'evidence'/('lighthouse-'+name+'.json')
 if p.exists():
  d=json.loads(p.read_text(encoding='utf-8-sig'));cats=d['categories'];a=d['audits'];results.append([name.capitalize(),str(round(cats['performance']['score']*100)),str(round(cats['seo']['score']*100)),str(round(cats['accessibility']['score']*100)),a['largest-contentful-paint']['displayValue'],a['cumulative-layout-shift']['displayValue']])
 else:results.append([name.capitalize(),'Pending','Pending','Pending','Pending','Pending'])
table(results,[105,70,70,70,103,93])
body('Target scores are Performance >=85, SEO >=95 and Accessibility >=90, with LCP below 2.5 seconds and CLS below 0.1. Local Lighthouse JSON files provide the measured results. All three pages meet Performance, SEO, Accessibility and CLS targets. The home and catalogue LCP exceeded 2.5 seconds in the final throttled mobile runs; the product page met the LCP target. A public production measurement is still needed. Before optimization, the mobile performance scores were home 82, product 92, catalogue 93. The latest scores appear above.')
body('Client code is limited to navigation, forms and stock polling. Server-rendered cards minimize browser JavaScript. Images use next/image with responsive sizes, and the local Inter font is loaded using next/font. The bundle analyzer command is npm run analyze. Webpack bundle analyzer measured nav.tsx at 1,463 parsed bytes / 785 gzip bytes before and 1,174 / 670 after deferring suggestions. This reduces the initial custom nav module by 19.8% parsed and 14.6% gzip. suggestions.tsx is asynchronously loaded (546 parsed, 389 gzip bytes) only on focus. Framework chunks remain larger.')
body('Production environment keys: DATABASE_URL, SESSION_SECRET, REVALIDATE_SECRET, NEXT_PUBLIC_SITE_URL. A public HTTPS host with PostgreSQL and persistent uploads storage is required. The health endpoint tests connectivity. Structured logs include query or API duration, while query plan evidence is included separately.')
end()
header('11  Submission and viva')
sub('Run and demonstrate')
body('Open the project folder, run npm install, start the local database with npm run db:start, seed with npm run db:seed, and run npm run dev. For production, use npm run build and npm start. The README lists sample roles and test commands.')
body('Test commands: npm run lint; npm run typecheck; npm test; npm run test:e2e; npm run test:concurrency; npm run db:benchmark. The build route matrix and database plans are stored in evidence. A six-minute narrated walkthrough uses genuine browser screenshots from the automated scenario demonstration.')
sub('Known limitations')
body('Local uploads need a persistent volume on the chosen host; horizontal deployment should use shared object storage. Login throttling is email-based. Catalogue pagination moves forward using a cursor and resets to the first page for backward navigation. Removed listings become drafts to preserve historic orders. A public production deployment and verified team commit participation require team access. Docker deployment files are included.')
sub('Individual contributions')
table([['Team member','Actual contribution (to be completed)'],['Maaz Khan (SP24-BAI-024)','__________________________________'],['Muhammad Hamza Habib (SP24-BAI-034)','__________________________________'],['Shafi Azam (SP24-BAI-047)','__________________________________']],[245,266])
body('Enter each member\'s verified development, testing, documentation or other contributions before submission.')
sub('Viva topics')
body('Explain App Router route groups, cache tags, cache lifetime, streaming and Suspense, JWT cookies, role and ownership checks, conditional stock decrement, composite indexes, cursor pagination and client boundaries. Discuss actual measured Lighthouse results and deployment requirements.')
end()
C.save()
print(OUT/'CampusMart Technical Report.pdf')
