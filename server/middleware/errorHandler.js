import mongoose from 'mongoose';
export function errorHandler(error,req,res,next) {
  if (res.headersSent) return next(error);
  if (error?.type === 'entity.too.large') return res.status(413).json({success:false,message:'Request body is too large.',errors:[]});
  if (error instanceof mongoose.Error.ValidationError || error?.name === 'ValidationError') return res.status(400).json({success:false,message:'Incident validation failed.',errors:Object.values(error.errors||{}).map(e=>({field:e.path,message:e.message}))});
  if (error?.name === 'StrictModeError') return res.status(400).json({success:false,message:'Unsupported field in request.',errors:[]});
  if (mongoose.connection.readyState !== 1 && ['MongooseError','MongoServerSelectionError','MongooseServerSelectionError'].includes(error?.name)) return res.status(503).json({success:false,message:'Database is unavailable.',errors:[]});
  const status = error.statusCode || 500;
  if (status >= 500) console.error('Unexpected server error:',error.message);
  res.status(status).json({success:false,message:status>=500?'An unexpected server error occurred.':error.message,errors:error.errors||[]});
}
