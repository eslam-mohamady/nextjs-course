<?php

use Illuminate\Support\Facades\Broadcast;

// قناة خاصة: المستخدم يقدر يشترك في قناته هو بس
Broadcast::channel('user.{id}', fn ($user, $id) => (int) $user->id === (int) $id);
