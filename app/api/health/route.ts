import { NextResponse } from "next/server";

export async function GET() {

    const health = {
        status: "Healthy",
        date: new Date().toISOString(),
    };

    return NextResponse.json(health);
}