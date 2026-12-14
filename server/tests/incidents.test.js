import 'dotenv/config';
import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import Incident from '../models/Incident.js';

const testUri=process.env.TEST_MONGODB_URI;
const suite=testUri ? test : test.skip;
let dbAvailable=false;
before(async()=>{
  if(!testUri) return;
  if(testUri===process.env.MONGODB_URI) throw new Error('TEST_MONGODB_URI must differ from MONGODB_URI.');
  const databaseName=new URL(testUri).pathname.replace(/^\//,'').split('?')[0];
  if(!databaseName || !/test/i.test(databaseName)) throw new Error('TEST_MONGODB_URI database name must include "test".');
  await mongoose.connect(testUri);
  dbAvailable=true;
  await Incident.deleteMany({});
});
after(async()=>{ if(dbAvailable){ await Incident.deleteMany({}); await mongoose.disconnect(); } });
const valid={title:'Mongo timeout',description:'The service could not connect to MongoDB.',severity:'high',status:'open',tags:['mongodb','api']};
async function create(data=valid){ return request(app).post('/api/incidents').send(data); }

suite('CRISP incidents API',()=>{
  test('health endpoint reports database connection',async()=>{
    const response=await request(app).get('/api/health'); assert.equal(response.status,200); assert.equal(response.body.data.status,'ok');
  });
  test('creates an incident with defaults and normalized deduplicated tags',async()=>{
    const response=await create({...valid,severity:undefined,status:undefined,tags:[' MongoDB ','mongodb','API']});
    assert.equal(response.status,201); assert.equal(response.body.data.severity,'medium'); assert.equal(response.body.data.status,'open'); assert.deepEqual(response.body.data.tags,['mongodb','api']);
  });
  test('rejects missing and whitespace-only required fields',async()=>{
    assert.equal((await create({description:'desc'})).status,400);
    assert.equal((await create({...valid,title:'   '})).status,400);
    assert.equal((await create({...valid,description:'   '})).status,400);
  });
  test('rejects invalid severity, status, tags and protected fields',async()=>{
    assert.equal((await create({...valid,severity:'urgent'})).status,400);
    assert.equal((await create({...valid,status:'closed'})).status,400);
    assert.equal((await create({...valid,tags:Array(11).fill('tag')})).status,400);
    assert.equal((await create({...valid,tags:['x'.repeat(31)]})).status,400);
    assert.equal((await create({...valid,tags:['   ']})).status,400);
    assert.equal((await create({...valid,resolvedAt:new Date()})).status,400);
  });
  test('lists, retrieves, searches and filters incidents',async()=>{
    const a=await create(); const b=await create({...valid,title:'React duplicate form',severity:'low',status:'investigating',tags:['react']});
    assert.equal((await request(app).get('/api/incidents')).body.data.length,2);
    assert.equal((await request(app).get(`/api/incidents/${a.body.data._id}`)).status,200);
    assert.equal((await request(app).get('/api/incidents?search=Mongo')).body.data.length,1);
    assert.equal((await request(app).get('/api/incidents?status=investigating&severity=low&tag=react')).body.data.length,1);
    assert.equal((await request(app).get('/api/incidents?search=%5B')).status,200);
    assert.equal((await request(app).get(`/api/incidents/${b.body.data._id}`)).body.data.title,'React duplicate form');
  });
  test('returns global statistics',async()=>{
    await create(); await create({...valid,status:'investigating'});
    await create({...valid,title:'Resolved example',status:'resolved',rootCause:'Cause',resolution:'Fix'});
    assert.deepEqual((await request(app).get('/api/incidents/stats')).body.data,{total:3,active:2,resolved:1});
  });
  test('updates incident without overwriting timeline and enforces resolution state',async()=>{
    const created=await create(); const id=created.body.data._id;
    assert.equal((await request(app).patch(`/api/incidents/${id}`).send({resolvedAt:new Date()})).status,400);
    const note=await request(app).post(`/api/incidents/${id}/timeline`).send({note:'Checked the server logs.'});
    assert.equal(note.status,201);
    assert.equal((await request(app).patch(`/api/incidents/${id}`).send({title:'Updated title'})).body.data.timeline.length,1);
    assert.equal((await request(app).patch(`/api/incidents/${id}`).send({status:'resolved'})).status,400);
    const resolved=await request(app).patch(`/api/incidents/${id}`).send({status:'resolved',rootCause:'Bad URI',resolution:'Corrected the URI'});
    assert.equal(resolved.status,200); assert.ok(resolved.body.data.resolvedAt);
    const stamp=resolved.body.data.resolvedAt;
    await new Promise(resolve=>setTimeout(resolve,20));
    const unrelated=await request(app).patch(`/api/incidents/${id}`).send({title:'Resolved title'});
    assert.equal(unrelated.body.data.resolvedAt,stamp);
    const reopened=await request(app).patch(`/api/incidents/${id}`).send({status:'open'});
    assert.equal(reopened.body.data.resolvedAt,null); assert.equal(reopened.body.data.timeline.length,1); assert.equal(reopened.body.data.resolution,'Corrected the URI');
  });
  test('adds nonempty timeline notes with server timestamps',async()=>{
    const incident=await create(); const id=incident.body.data._id;
    assert.equal((await request(app).post(`/api/incidents/${id}/timeline`).send({note:'   '})).status,400);
    const response=await request(app).post(`/api/incidents/${id}/timeline`).send({note:'Reproduced locally.'});
    assert.equal(response.status,201); assert.equal(response.body.data.timeline[0].note,'Reproduced locally.'); assert.ok(response.body.data.timeline[0].createdAt);
  });
  test('rejects malformed IDs, reports missing incidents and deletes records',async()=>{
    assert.equal((await request(app).get('/api/incidents/nope')).status,400);
    assert.equal((await request(app).get('/api/incidents/507f1f77bcf86cd799439011')).status,404);
    const item=await create(); assert.equal((await request(app).delete(`/api/incidents/${item.body.data._id}`)).status,204);
  });
});
