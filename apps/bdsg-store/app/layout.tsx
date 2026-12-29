import type {Metadata} from "next";
import Link from "next/link";
import {currentSession,authSettings} from "@/lib/auth";
import "./styles.css";
const live=process.env.BDSG_PUBLIC_LIVE==="1";
export const metadata:Metadata={title:{default:"BDSG App Store | Kho ứng dụng BDSG",template:"%s | BDSG App Store"},description:"Khám phá phần mềm mã nguồn mở và các ứng dụng đã phát hành từ BDSG Developer.",robots:{index:live,follow:live},icons:{icon:"/bdsg-symbol.svg"}};
export default async function Layout({children}:{children:React.ReactNode}){const session=await currentSession();return <html lang="vi"><body>
<a className="skip" href="#main">Đến nội dung</a>
<header className="topbar"><div className="shell topinner"><Link className="brand" href="/" aria-label="BDSG App Store"><img src="/bdsg-logo.svg" alt="BDSG" width={100} height={32}/><span>App Store</span></Link><nav aria-label="Điều hướng"><Link href="/#released">Ứng dụng đã phát hành</Link><Link href="/#software">Mã nguồn mở</Link><Link href="https://developer.bdsg.vn/">Nhà phát triển</Link></nav><div className="account">{session?<><span aria-label="Đã đăng nhập BDSG ID">{session.alias}</span><form method="POST" action="/api/auth/logout"><button className="btn ghost" type="submit">Đăng xuất</button></form></>:authSettings()?<Link className="btn primary" href="/api/auth/login">Đăng nhập BDSG ID</Link>:<span className="small muted">Xem tự do</span>}</div></div></header>
<main id="main" className="shell">{children}</main>
<footer className="shell footer"><div><strong>BDSG App Store</strong><p>Ứng dụng thật. Nguồn gốc rõ ràng.</p><small>Nền tảng được phát triển từ GetFoss (MIT) của Nitheesh Rajendran và Setups Works.</small></div><nav aria-label="Thông tin"><Link href="/about">Giới thiệu & giấy phép</Link><Link href="/privacy">Quyền riêng tư</Link><Link href="https://bdsg.vn/company/thuong-hieu">Nhận diện BDSG</Link><Link href="https://developer.bdsg.vn/">BDSG Developer</Link></nav></footer>
</body></html>}