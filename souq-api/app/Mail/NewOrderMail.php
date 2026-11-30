<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewOrderMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: "طلب جديد رقم {$this->order->id}");
    }

    public function content(): Content
    {
        return new Content(htmlString: "<p>طلب جديد بقيمة " . $this->order->total_cents / 100 . " جنيه من {$this->order->name}</p>");
    }
}
