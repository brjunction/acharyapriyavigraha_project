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
      // WebFolio is hidden for now: see src/lib/webfolio-on.ts. Temporary, so its addresses can come back.
      { source: "/webfolio", destination: "/teachings", permanent: false },
      { source: "/webfolio/:path((?!sw\\.js|manifest\\.webmanifest|icon-).+)", destination: "/teachings", permanent: false },
      // The apps have one page together.
      { source: "/resources/mobile-app", destination: "/resources/downloads#android", permanent: false },
      { source: "/resources/windows-app", destination: "/resources/downloads#windows", permanent: false },
      { source: "/resources/ios-app", destination: "/resources/downloads#ios", permanent: false },
      // everyone who serves the archive is on the Thank List
      { source: "/about/team", destination: "/thank-list", permanent: false },
      { source: "/gaudiya", destination: "/teachings/books", permanent: true },
      { source: "/gaudiya/:path*", destination: "/teachings/books", permanent: true },
      { source: "/gurudeva/guru-parampara/:path+", destination: "/gurudeva/guru-parampara", permanent: false },
      { source: "/resources/:slug(gaudiya-siddhanta|gaudiya-verses|holy-places|acaryas-works|padyavali-bhajans)", destination: "/resources", permanent: true },
    ];
  },
};
