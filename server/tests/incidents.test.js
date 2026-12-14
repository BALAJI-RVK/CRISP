import 'dotenv/config';
import { describe, it, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import Incident from '../models/Incident.js';

const testUri=process.env.TEST_MONGODB_URI;
const suite=testUri ? describe : describe.skip;
let dbAvailable=false;
before(async()=>{
  if(!testUri) return;
  if(testUri===process.env.MONGODB_URI) throw new Error('TEST_MONGODB_URI must differ from MONGODB_URI.');
  const databaseName=testUri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/i)?.[1] ?? '';
  if(!databaseName || !/test/i.test(databaseName)) throw new Error('TEST_MONGODB_URI database name must include "test".');
  await mongoose.connect(testUri);
  dbAvailable=true;
  await Incident.deleteMany({});
});
beforeEach(async()=>{ if(dbAvailable) await Incident.deleteMany({}); });
after(async()=>{ if(dbAvailable){ await Incident.deleteMany({}); await mongoose.disconnect(); } });
const valid={title:'Mongo timeout',description:'The service could not connect to MongoDB.',severity:'high',status:'open',tags:['mongodb','api']};
async function create(data=valid){ return request(app).post('/api/incidents').send(data); }

suite('CRISP incidents API',()=>{
  it('health endpoint reports database connection',async()=>{
    const response=await request(app).get('/api/health'); assert.equal(response.status,200); assert.equal(response.body.data.status,'ok');
  });
  it('creates an incident with defaults and normalized deduplicated tags',async()=>{
    const response=await create({...valid,severity:undefined,status:undefined,tags:[' MongoDB ','mongodb','API']});
    assert.equal(response.status,201); assert.equal(response.body.data.severity,'medium'); assert.equal(response.body.data.status,'open'); assert.deepEqual(response.body.data.tags,['mongodb','api']);
  });
  it('rejects missing and whitespace-only required fields',async()=>{
    assert.equal((await create({description:'desc'})).status,400);
    assert.equal((await create({...valid,title:'   '})).status,400);
    assert.equal((await create({...valid,description:'   '})).status,400);
  });
  it('rejects invalid severity, status, tags and protected fields',async()=>{
    assert.equal((await create({...valid,severity:'urgent'})).status,400);
    assert.equal((await create({...valid,status:'closed'})).status,400);
    assert.equal((await create({...valid,tags:Array(11).fill('tag')})).status,400);
    assert.equal((await create({...valid,tags:['x'.repeat(31)]})).status,400);
    assert.equal((await create({...valid,tags:['   ']})).status,400);
    assert.equal((await create({...valid,resolvedAt:new Date()})).status,400);
  });
  it('lists, retrieves, searches and filters incidents',async()=>{
    const a=await create(); const b=await create({...valid,title:'React duplicate form',description:'Submitting twice created duplicate entries.',severity:'low',status:'investigating',tags:['react']});
    assert.equal((await request(app).get('/api/incidents')).body.data.length,2);
    assert.equal((await request(app).get(`/api/incidents/${a.body.data._id}`)).status,200);
    assert.equal((await request(app).get('/api/incidents?search=Mongo')).body.data.length,1);
    assert.equal((await request(app).get('/api/incidents?status=investigating&severity=low&tag=react')).body.data.length,1);
    assert.equal((await request(app).get('/api/incidents?search=%5B')).status,200);
    assert.equal((await request(app).get(`/api/incidents/${b.body.data._id}`)).body.data.title,'React duplicate form');
  });
  it('returns global statistics',async()=>{
    await create(); await create({...valid,status:'investigating'});
    await create({...valid,title:'Resolved example',status:'resolved',rootCause:'Cause',resolution:'Fix'});
    assert.deepEqual((await request(app).get('/api/incidents/stats')).body.data,{total:3,active:2,resolved:1});
  });
  it('returns relevant similar incidents, excludes unrelated records, and caps suggestions at three',async()=>{
    const previous=await create({...valid,title:'MongoDB connection timeout',description:'Database connection timed out.',errorMessage:'ECONNREFUSED',status:'resolved',rootCause:'Network allowlist was missing.',resolution:'Added the application host.',tags:['mongodb']});
    await create({...valid,title:'React duplicate form',description:'Two submissions created duplicates.',tags:['react']});
    await create({...valid,title:'MongoDB connection timeout',description:'Database connection timed out.',errorMessage:'ECONNREFUSED',tags:['mongodb']});
    await create({...valid,title:'MongoDB connection timeout',description:'Database connection timed out.',errorMessage:'ECONNREFUSED',tags:['mongodb']});
    const response=await request(app).post('/api/incidents/similar').send({title:'MongoDB connection timeout',description:'',errorMessage:'ECONNREFUSED',tags:['mongodb']});
    assert.equal(response.status,200);
    assert.equal(response.body.data.length,3);
    assert.equal(response.body.data[0]._id,previous.body.data._id);
    assert.ok(response.body.data[0].matchingKeywords.includes('mongodb'));
    assert.ok(response.body.data.every(item=>item.title!=='React duplicate form'));
    assert.equal((await request(app).post('/api/incidents/similar').send({title:'',tags:[]})).status,400);
    assert.equal((await request(app).post('/api/incidents/similar').send({title:'x'.repeat(121)})).status,400);
  });
  it('calculates actual engineering insights and handles an empty collection',async()=>{
    const empty=(await request(app).get('/api/incidents/insights')).body.data;
    assert.equal(empty.total,0);assert.equal(empty.resolutionRate,0);assert.equal(empty.averageElapsedResolutionMs,null);
    await create();
    await create({...valid,title:'Investigating incident',status:'investigating',tags:['mongodb','api']});
    await create({...valid,title:'Resolved incident',status:'resolved',rootCause:'Cause',resolution:'Fix',tags:['mongodb']});
    const result=(await request(app).get('/api/incidents/insights')).body.data;
    assert.equal(result.total,3);assert.equal(result.active,2);assert.equal(result.resolved,1);assert.equal(result.resolutionRate,33.3);
    assert.ok(result.averageElapsedResolutionMs>=0);assert.equal(result.resolvedWithTimestamps,1);
    assert.equal(result.severityDistribution.find(item=>item.severity==='high').count,3);
    assert.equal(result.topTags[0].tag,'mongodb');assert.equal(result.topTags[0].count,3);
  });
  it('validates and persists optional prevention notes',async()=>{
    const created=await create({...valid,preventionNotes:'Check the allowlist during deployment.'});
    assert.equal(created.status,201);assert.equal(created.body.data.preventionNotes,'Check the allowlist during deployment.');
    const id=created.body.data._id;
    const updated=await request(app).patch(`/api/incidents/${id}`).send({preventionNotes:'Document the network prerequisite.'});
    assert.equal(updated.status,200);assert.equal(updated.body.data.preventionNotes,'Document the network prerequisite.');
    assert.equal((await request(app).get(`/api/incidents/${id}`)).body.data.preventionNotes,'Document the network prerequisite.');
    assert.equal((await request(app).patch(`/api/incidents/${id}`).send({preventionNotes:'x'.repeat(5001)})).status,400);
  });
  it('updates incident without overwriting timeline and enforces resolution state',async()=>{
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
  it('adds nonempty timeline notes with server timestamps',async()=>{
    const incident=await create(); const id=incident.body.data._id;
    assert.equal((await request(app).post(`/api/incidents/${id}/timeline`).send({note:'   '})).status,400);
    const response=await request(app).post(`/api/incidents/${id}/timeline`).send({note:'Reproduced locally.'});
    assert.equal(response.status,201); assert.equal(response.body.data.timeline[0].note,'Reproduced locally.'); assert.ok(response.body.data.timeline[0].createdAt);
  });
  it('rejects malformed IDs, reports missing incidents and deletes records',async()=>{
    assert.equal((await request(app).get('/api/incidents/nope')).status,400);
    assert.equal((await request(app).get('/api/incidents/507f1f77bcf86cd799439011')).status,404);
    const item=await create(); assert.equal((await request(app).delete(`/api/incidents/${item.body.data._id}`)).status,204);
  });
});
