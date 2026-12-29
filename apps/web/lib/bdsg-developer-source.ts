export type DeveloperRepoLink = {
  repo_key: string;
  repo_url: string;
  clone_url: string;
  public_verified: boolean;
  upstream_commit: string;
  public_verified_at: string;
};
export function developerRepoFor(repo: string, entries: readonly DeveloperRepoLink[]): DeveloperRepoLink | undefined {
  const key=repo.toLowerCase();
  const found=entries.filter(x=>x.repo_key===key);
  if(found.length!==1)return undefined;
  const x=found[0];
  if(x.public_verified!==true || !/^[a-f0-9]{40}$/.test(x.upstream_commit) || !Number.isFinite(Date.parse(x.public_verified_at)))return undefined;
  try {
    const u=new URL(x.repo_url);
    if(u.origin!=="https://developer.bdsg.vn" || u.username || u.password || u.search || u.hash || !/^\/[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(u.pathname) || x.repo_url!==u.href || x.clone_url!==u.href+".git")return undefined;
    if(u.pathname.split("/").slice(1).some(p=>p==="."||p===".."))return undefined;
    return x;
  } catch {return undefined;}
}
