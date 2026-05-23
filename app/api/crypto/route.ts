// Stub — crypto API route disabled
export async function GET() {
  return Response.json({ error: "Crypto data not available" }, { status: 404 });
}
