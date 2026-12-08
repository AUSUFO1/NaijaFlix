// PLACEHOLDER data for the design preview only. Replaced by D1 queries later.
export type Movie = { slug: string; title: string; year: number; genre: string; hue: number };

const t = (n: number, year: number, genre: string): Movie => ({
  slug: `sample-title-${n}`,
  title: `Sample Title ${n}`,
  year,
  genre,
  hue: 18 + ((n * 7) % 22),
});

export const trending: Movie[] = [t(1, 1998, "Comedy"), t(2, 2003, "Drama"), t(3, 1996, "Comedy"), t(4, 2008, "Family"), t(5, 2001, "Drama"), t(6, 1999, "Comedy")];
export const decades: { label: string; movies: Movie[] }[] = [
  { label: "The 90s", movies: [t(7, 1994, "Drama"), t(8, 1997, "Comedy"), t(9, 1992, "Family"), t(10, 1999, "Drama"), t(11, 1995, "Comedy")] },
  { label: "2000s Classics", movies: [t(12, 2002, "Comedy"), t(13, 2005, "Drama"), t(14, 2007, "Family"), t(15, 2004, "Comedy"), t(16, 2009, "Drama")] },
  { label: "2010s", movies: [t(17, 2011, "Comedy"), t(18, 2013, "Drama"), t(19, 2015, "Family"), t(20, 2012, "Comedy"), t(21, 2016, "Drama")] },
];
export const reels = [
  { creator: "@creator_one", platform: "YouTube Shorts" },
  { creator: "@creator_two", platform: "YouTube Shorts" },
  { creator: "@creator_three", platform: "TikTok" },
  { creator: "@creator_four", platform: "Instagram" },
  { creator: "@creator_five", platform: "YouTube Shorts" },
];
export const actors = ["Actor One", "Actor Two", "Actor Three", "Actor Four", "Actor Five", "Actor Six", "Actor Seven"];
export const chips = ["Comedy", "Drama", "Family", "Romance", "Action", "1990s", "2000s", "2010s"];

// Real video ids found on YouTube. Hero pictures are the official thumbnails; only videos with a full 1280x720 thumbnail may be used here (the importer must check this). Years unknown so not shown.
export const heroSlides = [
  { id: "R7uHPy_HtuQ", title: "Cross and Die", meta: "Full movie · PureNolly Premium TV" },
  { id: "SgoyaIerG_M", title: "Okwu Na Uka", meta: "Full movie · THE FLICK ONLINE" },
  { id: "H6kUEOCOpa8", title: "Pawpaw and His Oga's Daughter", meta: "Full movie · Nolly Great Movies" },
  { id: "tsdf839gvyk", title: "Ukwa Achi Na Aka", meta: "Full movie · YUMMY NOLLYWOOD MOVIES" },
];
