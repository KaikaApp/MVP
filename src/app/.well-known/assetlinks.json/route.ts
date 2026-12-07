export function GET() {
  const fingerprints = (process.env.KAIKA_ANDROID_APP_LINK_SHA256 ?? "")
    .split(",")
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);

  if (fingerprints.length === 0 || !fingerprints.every((value) => /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(value))) {
    return new Response(null, { status: 404 });
  }

  return Response.json([{
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "io.kaika.app",
      sha256_cert_fingerprints: fingerprints,
    },
  }]);
}
