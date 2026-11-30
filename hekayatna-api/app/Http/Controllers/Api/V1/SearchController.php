<?php
namespace App\Http\Controllers\Api\V1;
use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\Request;
class SearchController extends Controller {
 public function __invoke(Request $r){
  $d=$r->validate(['q'=>'nullable|string|max:100','tag'=>'nullable|string|max:80','sort'=>'nullable|in:latest,relevance','page'=>'nullable|integer|min:1']);
  $q=trim($d['q']??'');$driver=Post::query()->getConnection()->getDriverName();
  $posts=Post::published()->with('author','tags')->withCount('likes','comments')
   ->when($q!=='',function($b)use($q,$driver){
    if($driver==='mysql')$b->whereFullText(['title','excerpt'],$q);
    else $b->where(fn($w)=>$w->where('title','like','%'.str_replace(['%','_'],['\%','\_'],$q).'%')->orWhere('excerpt','like','%'.$q.'%'));
   })->when($d['tag']??null,fn($b,$tag)=>$b->whereHas('tags',fn($t)=>$t->where('slug',$tag)));
  if(($d['sort']??'latest')==='relevance'&&$q!=='')$posts->orderByRaw('CASE WHEN title LIKE ? THEN 0 ELSE 1 END',['%'.$q.'%']);
  return PostResource::collection($posts->latest('published_at')->latest('id')->paginate(12));
 }
}
