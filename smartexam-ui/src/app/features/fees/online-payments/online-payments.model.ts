export interface OnlinePaymentOrderRequest { dueIds: number[]; }
export interface OnlinePaymentVerifyRequest { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string; }
export interface OnlinePaymentOrder { onlineOrderId:number; razorpayKeyId:string; razorpayOrderId:string; amount:number; amountInPaise:number; currency:string; status:string; feePaymentId:number|null; receiptNumber:string|null; }
export interface RazorpayCheckoutOptions { key:string; amount:number; currency:string; name:string; description:string; order_id:string; handler:(r:{razorpay_payment_id:string;razorpay_order_id:string;razorpay_signature:string})=>void; modal?:{ondismiss?:()=>void}; theme?:{color?:string}; }
declare global { interface Window { Razorpay?: new (options:RazorpayCheckoutOptions)=>{open():void;on(event:string,callback:(response:any)=>void):void}; } }
