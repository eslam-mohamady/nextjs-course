<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\{Schema,DB};
return new class extends Migration {
 public function up():void {if(DB::getDriverName()==='mysql')Schema::table('posts',fn(Blueprint $t)=>$t->fullText(['title','excerpt']));}
 public function down():void {if(DB::getDriverName()==='mysql')Schema::table('posts',fn(Blueprint $t)=>$t->dropFullText(['title','excerpt']));}
};
