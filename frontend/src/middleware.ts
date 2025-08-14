import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
    // Middleware logic here
    const token = request.headers.get("Authorization");
    if(token === null) {
        // return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        // redirect to the login page
        return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();


}

export const config = {
    matcher: ["/api/:path*"],


};