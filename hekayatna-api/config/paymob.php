<?php
return [
 'secret_key'=>env('PAYMOB_SECRET_KEY'),
 'public_key'=>env('PAYMOB_PUBLIC_KEY'),
 'hmac_secret'=>env('PAYMOB_HMAC_SECRET'),
 'integration_id'=>(int)env('PAYMOB_INTEGRATION_ID'),
 'notification_url'=>env('PAYMOB_NOTIFICATION_URL'),
 'return_url'=>env('PAYMOB_RETURN_URL','http://localhost:3100/billing/result'),
];
