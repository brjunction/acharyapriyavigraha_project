/** Addresses of the removed Gauḍīya library pages keep working (the site now focuses on Śrīla Gurudeva). */
export default {
  async redirects() {
    return [
      { source: "/gaudiya", destination: "/teachings/books", permanent: true },
      { source: "/gaudiya/:path*", destination: "/teachings/books", permanent: true },
      { source: "/gurudeva/guru-parampara/:path+", destination: "/gurudeva/guru-parampara", permanent: false },
      { source: "/resources/:slug(gaudiya-siddhanta|gaudiya-verses|holy-places|acaryas-works|padyavali-bhajans)", destination: "/resources", permanent: true },
    ];
  },
};
