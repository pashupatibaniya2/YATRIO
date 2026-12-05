import { db, config } from "hatchable";
export const access="public";
export const methods=["GET"];
export default async function(req,res){
 const rows=await db.query("SELECT method_code,display_name,enabled,integration_status,settlement_country,settlement_currency,account_holder,bank_name,account_number,branch_name,qr_image_url,customer_instructions FROM yatrio_payment_method_settings ORDER BY method_code");
 const by=Object.fromEntries(rows.rows.map(x=>[x.method_code,x]));
 const wallets=[];
 const khalti=await config.get("KHALTI_LIVE_SECRET_KEY");
 const esewaSecret=await config.get("ESEWA_SECRET_KEY"),esewaProduct=await config.get("ESEWA_PRODUCT_CODE");
 const foneSecret=await config.get("FONEPAY_SECRET_KEY"),foneMerchant=await config.get("FONEPAY_MERCHANT_CODE"),foneUser=await config.get("FONEPAY_USERNAME"),fonePass=await config.get("FONEPAY_PASSWORD");
 if(khalti)wallets.push({code:"khalti",label:"Khalti",available:true,kind:"wallet"});
 if(esewaSecret&&esewaProduct)wallets.push({code:"esewa",label:"eSewa",available:true,kind:"wallet"});
 if(foneSecret&&foneMerchant&&foneUser&&fonePass)wallets.push({code:"fonepay",label:"Fonepay Dynamic QR",available:true,kind:"qr"});
 const bank=by.bank_transfer;
 const bankAvailable=!!(bank&&bank.enabled&&bank.integration_status==="manual_review"&&bank.account_holder&&bank.bank_name&&bank.account_number);
 const methodsOut=[...wallets];
 if(bankAvailable)methodsOut.push({code:"bank_transfer",label:bank.display_name,available:true,kind:"manual",settlement_currency:"NPR",settlement_country:"NP",account_holder:bank.account_holder,bank_name:bank.bank_name,account_number:bank.account_number,branch_name:bank.branch_name,qr_image_url:bank.qr_image_url,customer_instructions:bank.customer_instructions});
 return res.json({settlement:{country:"NP",currency:"NPR"},methods:methodsOut,unavailable:[{code:"nepalpay_qr",label:"NEPALPAY QR",reason:"Requires merchant enrollment through an acquiring bank and dynamic-QR API activation."},{code:"moco_unified_qr",label:"MOCO Unified QR",reason:"Requires MOCO merchant onboarding and third-party integration activation."},{code:"cybersource_cards",label:"International Visa / Mastercard via CyberSource",reason:"Requires a Nepal bank e-commerce merchant agreement, settlement account and signed gateway integration."},{code:"nabil_epg_cards",label:"International cards via Nabil EPG",reason:"Requires a Nabil EPG merchant agreement, account and API integration."},{code:"upi_cross_border",label:"Cross-border UPI",reason:"Available only through an approved acquiring partner and eligible customer/payment context."}],bank_transfer_configured:bankAvailable});
}