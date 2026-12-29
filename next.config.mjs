/** Addresses of the removed Gauḍīya library and paramparā pages keep working (the site now focuses on Śrīla Gurudeva). */
export default {
  async redirects() {
    return [
      { source: "/gaudiya", destination: "/teachings/books", permanent: true },
      { source: "/gaudiya/:path*", destination: "/teachings/books", permanent: true },
      { source: "/gurudeva/guru-parampara", destination: "/gurudeva", permanent: true },
      { source: "/gurudeva/guru-parampara/:path*", destination: "/gurudeva", permanent: true },
      // the Projects section became “Śrīla Gurudeva’s places”
      { source: "/gurudeva/iskcon-bhubaneswar", destination: "/gurudeva/his-places/iskcon-bhubaneswar", permanent: false },
      { source: "/gurudeva/temples", destination: "/gurudeva/his-places", permanent: false },
      { source: "/gurudeva/projects", missing: [{ type: "query", key: "section" }, { type: "query", key: "q" }], destination: "/gurudeva/his-places", permanent: false },
      { source: "/resources/:slug(gaudiya-siddhanta|gaudiya-verses|holy-places|acaryas-works|padyavali-bhajans)", destination: "/resources", permanent: true },
    ];
  },
};
