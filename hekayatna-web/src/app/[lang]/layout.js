import { notFound } from "next/navigation";
export function generateStaticParams(){return [{lang:'ar'},{lang:'en'}];}
export default async function Layout({params,children}){const {lang}=await params;if(!['ar','en'].includes(lang))notFound();return <div lang={lang} dir={lang==='ar'?'rtl':'ltr'}>{children}</div>;}
