import {NextResponse} from "next/server";
import {currentSession,authSettings} from "@/lib/auth";
export async function GET(){const s=await currentSession();return NextResponse.json({enabled:!!authSettings(),authenticated:!!s,...(s?{display_name:s.alias}:{})},{headers:{"Cache-Control":"no-store"}});}