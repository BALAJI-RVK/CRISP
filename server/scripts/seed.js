import 'dotenv/config';
import mongoose from 'mongoose';
import Incident from '../models/Incident.js';
const uri=process.env.MONGODB_URI;
if(!uri) throw new Error('Set MONGODB_URI before seeding.');
await mongoose.connect(uri);
const now=Date.now();
const examples=[
  {title:'MongoDB connection timeout',description:'The API could not establish a connection after a network change.',errorMessage:'MongooseServerSelectionError: Server selection timed out',severity:'high',status:'resolved',tags:['mongodb','network'],rootCause:'The Atlas IP allowlist did not include the current office egress IP.',resolution:'Added the approved network range and verified a clean reconnect.',timeline:[{note:'Confirmed DNS resolves from the application host.'},{note:'Compared the deployed egress IP with the Atlas allowlist.'}]},
  {title:'Duplicate React form submission',description:'Creating an incident twice on a slow connection.',severity:'medium',status:'investigating',tags:['react','forms'],timeline:[{note:'Reproduced by double clicking Save while the request was pending.'}]},
  {title:'Missing environment variable',description:'A staging process started without its API origin setting.',errorMessage:'VITE_API_URL is undefined',severity:'high',status:'resolved',tags:['configuration','vite'],rootCause:'The staging build did not receive the required Vite variable.',resolution:'Added the value to the staging build configuration and documented it.'},
  {title:'Incorrect Express route order',description:'The stats path was interpreted as an incident ID.',severity:'low',status:'resolved',tags:['express','routing'],rootCause:'The parameter route was registered before the fixed stats route.',resolution:'Registered /stats before /:id and added a route regression test.'},
  {title:'Unexpected CORS error',description:'The local client origin was not permitted by the API.',errorMessage:'Blocked by CORS policy',severity:'medium',status:'open',tags:['cors','local-development']}
];
for(const example of examples){
  const exists=await Incident.exists({title:example.title});
  if(!exists){ if(example.status==='resolved') example.resolvedAt=new Date(now); await Incident.create(example); }
}
console.log('Demo incidents added when absent; existing records were left intact.');
await mongoose.disconnect();
