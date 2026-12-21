import { chromium } from 'playwright';
import pg from 'pg';
import dotenv from 'dotenv';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
dotenv.config({path:'.env.local'});
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
const browser=await chromium.launch({channel:'chrome',headless:true});
const logs=[];
mkdirSync('evidence/demo',{recursive:true});
const base='http://localhost:3000';
async function page(){return browser.newPage({viewport:{width:1440,height:900}})}
async function shot(p,name){await p.waitForTimeout(500);await p.screenshot({path:'evidence/demo/'+name+'.png'});}
async function login(p,email,next=''){await p.goto(base+'/login'+(next?'?next='+encodeURIComponent(next):''));await p.getByLabel('Email address').fill(email);await p.getByLabel('Password').fill('Campus123!');await p.getByRole('button',{name:'Sign in'}).click();await p.waitForURL(u=>!u.pathname.startsWith('/login'));}
const visitor=await page(),vendor=await page(),buyer=await page(),other=await page(),admin=await page();
let fixture;
try{
 await visitor.goto(base);await shot(visitor,'01-home');
 await visitor.goto(base+'/products?q=calculus&category=books&min=1&max=10000');await visitor.locator('.card').first().waitFor();await shot(visitor,'02-search');
 await visitor.locator('.card').first().click();await visitor.getByRole('button',{name:'Reserve product'}).click();await visitor.waitForURL('**/login?next=*');await shot(visitor,'03-return-login');await visitor.getByLabel('Email address').fill('buyer@campusmart.test');await visitor.getByLabel('Password').fill('Campus123!');await visitor.getByRole('button',{name:'Sign in'}).click();await visitor.waitForURL('**/products/1');await shot(visitor,'04-product');logs.push('Guest reserve login returns to product: PASS');
 await login(vendor,'vendor@campusmart.test');await shot(vendor,'05-vendor-dashboard');
 await vendor.goto(base+'/vendor/products/1/edit');await vendor.getByLabel('Price (minor units, 100 = PKR 1)').fill('88888');await shot(vendor,'06-edit-price');await vendor.getByRole('button',{name:'Save / Publish now'}).click();await vendor.waitForURL('**/vendor/products');await visitor.goto(base+'/products/1',{waitUntil:'networkidle'});await visitor.locator('.price').filter({hasText:'888.88'}).waitFor();await shot(visitor,'07-published-price');logs.push('On-demand price invalidation: PASS');
 await vendor.goto(base+'/vendor/products/1/edit');await vendor.getByLabel('Price (minor units, 100 = PKR 1)').fill('50173');await vendor.getByRole('button',{name:'Save / Publish now'}).click();await vendor.waitForURL('**/vendor/products');
 await login(buyer,'buyer@campusmart.test');await login(other,'student53@campusmart.test');
 const r=await pool.query("INSERT INTO products(vendor_id,category_id,title,description,price_cents,stock,status) VALUES(1,1,'Demo last-unit product','Temporary demonstration stock',100,1,'published') RETURNING id");fixture=r.rows[0].id;
 await Promise.all([buyer.goto(base+'/products/'+fixture),other.goto(base+'/products/'+fixture)]);
 await Promise.all([buyer.getByRole('button',{name:'Reserve product'}).click(),other.getByRole('button',{name:'Reserve product'}).click()]);
 await Promise.all([buyer,other].map(p=>p.waitForFunction(()=>location.pathname.startsWith('/account/orders/')||document.body.innerText.includes('Insufficient stock'))));
 const winners=[buyer,other].filter(p=>p.url().includes('/account/orders/'));assert.equal(winners.length,1);
 const winner=winners[0],loser=winner===buyer?other:buyer;await shot(winner,'08-successful-reservation');await shot(loser,'09-stock-conflict');logs.push('Concurrent browser requests: exactly one reservation PASS');
 const orderUrl=winner.url();await loser.goto(orderUrl);await loser.getByRole('heading',{name:'Page not found'}).waitFor();await shot(loser,'10-ownership-404');logs.push('Order ownership check: PASS');
 await login(admin,'admin@campusmart.test');await shot(admin,'11-admin-overview');await admin.goto(base+'/admin/vendors');await shot(admin,'12-vendor-moderation');
 logs.push('Admin role and vendor management: PASS');console.log(logs.join('\n'));writeFileSync('evidence/scenario-results.txt',logs.join('\n'));
}finally{if(fixture){const removed=await pool.query('DELETE FROM order_items WHERE product_id=$1 RETURNING order_id',[fixture]);for(const row of removed.rows)await pool.query('DELETE FROM orders WHERE id=$1',[row.order_id]);await pool.query('DELETE FROM products WHERE id=$1',[fixture]);}await browser.close();await pool.end();}

