import { describe,it,expect,vi } from "vitest";
import { cn,initials,decodeParam,timeAgo } from "../src/lib/utils";
import { safeNext } from "../src/lib/safe-next";
import { plainText } from "../src/lib/tiptap";
describe('safe helpers',()=>{
 it('joins only nonempty classes',()=>expect(cn('a',false,null,'b')).toBe('a b'));
 it('initials keep Arabic meaningful',()=>expect(initials('الصبر الوقت')).toBe('صو'));
 it('decodes Arabic params but tolerates malformed input',()=>{expect(decodeParam('%D9%85')).toBe('م');expect(decodeParam('%bad')).toBe('%bad');});
 it('redirects reject external and protocol relative values',()=>{expect(safeNext('https://evil.test')).toBe('/');expect(safeNext('//evil.test')).toBe('/');expect(safeNext('/dashboard')).toBe('/dashboard');});
 it('extracts text without interpreting markup',()=>expect(plainText({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'<script>test</script>'}]}]})).toContain('<script>test</script>'));
 it('formats relative time from an injected clock',()=>{vi.spyOn(Date,'now').mockReturnValue(1000000);expect(timeAgo(new Date(1000000))).toBe('الآن');vi.restoreAllMocks();});
});
