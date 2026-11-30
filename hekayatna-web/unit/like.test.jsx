import React from "react";
import {it,expect,vi} from "vitest";
import {render,screen,fireEvent,waitFor} from "@testing-library/react";
vi.mock('@laravel/echo-react',()=>({useEchoPublic:vi.fn()}));
vi.mock('@/lib/echo',()=>({}));
vi.mock('@/actions/live',()=>({toggleLike:vi.fn()}));
import LikeButton from '../src/components/article/LikeButton';
import {toggleLike} from '@/actions/live';
it('commits successful like without refetching article',async()=>{
 toggleLike.mockResolvedValue({liked:true,likes_count:4});render(<LikeButton postId={1} initial={{liked:false,likes_count:3}}/>);
 fireEvent.click(screen.getByTestId('like'));await waitFor(()=>expect(screen.getByTestId('like')).toHaveAttribute('aria-pressed','true'));expect(screen.getByTestId('like-count')).toHaveTextContent('4');
});
it('rolls back optimistic change when unauthenticated',async()=>{
 toggleLike.mockResolvedValue({error:'سجّل دخولك الأول'});render(<LikeButton postId={1} initial={{liked:false,likes_count:3}}/>);
 fireEvent.click(screen.getByTestId('like'));await screen.findByRole('alert');expect(screen.getByTestId('like')).toHaveAttribute('aria-pressed','false');expect(screen.getByTestId('like-count')).toHaveTextContent('3');
});
