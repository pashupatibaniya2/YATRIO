import { db } from "hatchable";
export const access = "admin";
export const methods = ["GET"];
export default async function(req,res){
  const result=await db.query("SELECT now() AS checked_at");
  return res.json({
    authorized:true,
    project:"YATRIO",
    checked_at:result.rows[0]?.checked_at||new Date().toISOString(),
    test_policy:{
      endpoint:"/api/search",
      method:"GET",
      stages:[10,25,50,100],
      max_requests_per_run:100,
      writes_customer_data:false,
      creates_bookings:false,
      processes_payments:false,
      note:"Controlled read-only smoke/load test. Higher stages require separate capacity approval and a provider-approved test window."
    }
  });
}