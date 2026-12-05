import { db } from "hatchable";
export const access="admin";
export const methods=["GET","POST"];
export default async function(req,res){
 if(req.method==="GET"){
  const r=await db.query("SELECT method_code,display_name,enabled,integration_status,settlement_country,settlement_currency,account_holder,bank_name,account_number,branch_name,qr_image_url,customer_instructions,updated_at FROM yatrio_payment_method_settings ORDER BY method_code");
  return res.json({methods:r.rows});
 }
 const b=req.body||{};
 if(String(b.method_code||"")!=="bank_transfer")return res.status(400).json({error:"Only Nepal bank-transfer details can be configured here. Card and cross-border methods require an approved payment-provider integration."});
 const accountHolder=String(b.account_holder||"").trim().slice(0,120),bankName=String(b.bank_name||"").trim().slice(0,120),accountNumber=String(b.account_number||"").trim().slice(0,80),branch=String(b.branch_name||"").trim().slice(0,120),qr=String(b.qr_image_url||"").trim().slice(0,500),instructions=String(b.customer_instructions||"").trim().slice(0,1000);
 const enable=b.enabled===true;
 if(enable&&(!accountHolder||!bankName||!accountNumber))return res.status(400).json({error:"To enable bank transfer, provide the verified account holder, bank name and account number."});
 if(qr&&!/^https:\/\//i.test(qr))return res.status(400).json({error:"QR image URL must use HTTPS."});
 const r=await db.query("UPDATE yatrio_payment_method_settings SET enabled=$1,account_holder=$2,bank_name=$3,account_number=$4,branch_name=$5,qr_image_url=$6,customer_instructions=$7,updated_at=now() WHERE method_code='bank_transfer' RETURNING method_code,display_name,enabled,integration_status,settlement_country,settlement_currency,account_holder,bank_name,account_number,branch_name,qr_image_url,customer_instructions,updated_at",[enable,accountHolder,bankName,accountNumber,branch,qr,instructions]);
 return res.json({method:r.rows[0],message:enable?"Nepal bank transfer is enabled. Customer payments remain pending until an administrator verifies actual bank credit.":"Nepal bank transfer is disabled."});
}