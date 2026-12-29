/** Addresses of the removed Gauḍīya library pages keep working (the site now focuses on Śrīla Gurudeva). */
export default {
  /** The Android app is served as an installable file. */
  async headers() {
    return [{ source: "/app/Taptajivanam.apk", headers: [{ key: "Content-Type", value: "application/vnd.android.package-archive" }, { key: "Content-Disposition", value: 'attachment; filename="Taptajivanam.apk"' }, { key: "Cache-Control", value: "public, max-age=0, must-revalidate" }] },
      // the app looks here for a newer version
      { source: "/app/version.json", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }, { key: "Cache-Control", value: "public, max-age=0, must-revalidate" }] }];
  },
  async redirects() {
    return [
      { source: "/gaudiya", destination: "/teachings/books", permanent: true },
      { source: "/gaudiya/:path*", destination: "/teachings/books", permanent: true },
      { source: "/gurudeva/guru-parampara/:path+", destination: "/gurudeva/guru-parampara", permanent: false },
      { source: "/resources/:slug(gaudiya-siddhanta|gaudiya-verses|holy-places|acaryas-works|padyavali-bhajans)", destination: "/resources", permanent: true },
    ];
  },
};
