import SourceRepositoryIndex from "@/components/SourceRepositoryIndex";
import data from "@/data/bdsg-source-repositories.json";
export const metadata={title:"Source & technology | BDSG App Store",description:"Verified public source repositories and source technology, not installer downloads."};
export default async function Page({searchParams}:{searchParams:Promise<{repo?:string|string[]}>}){
 const value=(await searchParams).repo;
 const initialRepo=typeof value==="string"&&data.some(row=>row.repo_key===value)?value:null;
 return <SourceRepositoryIndex initialRepo={initialRepo}/>;
}
