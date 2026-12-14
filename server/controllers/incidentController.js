import Incident from '../models/Incident.js';

function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function normalizeTags(tags=[]) { return [...new Set(tags.map(tag=>tag.trim().toLowerCase()))]; }
function sendNotFound(res) { return res.status(404).json({success:false,message:'Incident not found.',errors:[]}); }

export async function listIncidents(req,res,next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.tag) filter.tags = req.query.tag.trim().toLowerCase();
    if (req.query.search?.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()),'i');
      filter.$or = ['title','description','errorMessage','tags','rootCause','resolution'].map(field=>({[field]:regex}));
    }
    const incidents = await Incident.find(filter).sort({updatedAt:-1}).lean();
    res.json({success:true,data:incidents});
  } catch(error) { next(error); }
}
export async function getStats(req,res,next) {
  try {
    const [total, resolved] = await Promise.all([Incident.countDocuments(),Incident.countDocuments({status:'resolved'})]);
    res.json({success:true,data:{total,active:total-resolved,resolved}});
  } catch(error) { next(error); }
}
export async function getIncident(req,res,next) {
  try { const incident=await Incident.findById(req.params.id).lean(); if(!incident)return sendNotFound(res); res.json({success:true,data:incident}); } catch(error) { next(error); }
}
export async function createIncident(req,res,next) {
  try {
    const payload={...req.body,tags:normalizeTags(req.body.tags)};
    if(payload.status==='resolved') payload.resolvedAt=new Date();
    const incident=await Incident.create(payload);
    res.status(201).json({success:true,data:incident});
  } catch(error) { next(error); }
}
export async function updateIncident(req,res,next) {
  try {
    const incident=await Incident.findById(req.params.id); if(!incident)return sendNotFound(res);
    const payload={...req.body};
    if(Object.hasOwn(payload,'tags')) payload.tags=normalizeTags(payload.tags);
    const nextStatus=payload.status ?? incident.status;
    if(nextStatus==='resolved') {
      const rootCause=(payload.rootCause ?? incident.rootCause ?? '').trim();
      const resolution=(payload.resolution ?? incident.resolution ?? '').trim();
      if(!rootCause || !resolution) return res.status(400).json({success:false,message:'Resolved incidents require both a root cause and resolution.',errors:[{field:!rootCause?'rootCause':'resolution',message:'This field is required when status is resolved.'}]});
      if(incident.status!=='resolved') incident.resolvedAt=new Date();
    } else incident.resolvedAt=null;
    Object.assign(incident,payload);
    await incident.save();
    res.json({success:true,data:incident});
  } catch(error) { next(error); }
}
export async function deleteIncident(req,res,next) {
  try { const incident=await Incident.findByIdAndDelete(req.params.id); if(!incident)return sendNotFound(res); res.status(204).end(); } catch(error) { next(error); }
}
export async function addTimelineEntry(req,res,next) {
  try {
    const incident=await Incident.findById(req.params.id); if(!incident)return sendNotFound(res);
    incident.timeline.push({note:req.body.note});
    await incident.save();
    res.status(201).json({success:true,data:incident});
  } catch(error) { next(error); }
}
