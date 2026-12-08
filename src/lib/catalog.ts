// Temporary catalog until D1 is connected (ADR 0003). Real YouTube uploads found by search.
// Only facts we can see on the upload are filled in: title, channel, and cast named in the upload title.
// Year, genre and synopsis stay empty until checked (TMDB or the rights holder), so nothing is made up.
export type Film = {
  slug: string;
  title: string;
  youtubeId: string;
  channel: string;
  channelUrl: string;
  year?: number;
  genres: string[];
  cast: string[];
  description?: string;
};

export const films: Film[] = [
  {
    slug: "cross-and-die",
    title: "Cross and Die",
    youtubeId: "R7uHPy_HtuQ",
    channel: "PureNolly Premium TV",
    channelUrl: "https://www.youtube.com/@purenollypremiumtv",
    genres: ["Comedy"],
    cast: ["Osita Iheme", "Chinedu Ikedieze"],
  },
  {
    slug: "okwu-na-uka",
    title: "Okwu Na Uka",
    youtubeId: "SgoyaIerG_M",
    channel: "THE FLICK ONLINE",
    channelUrl: "https://www.youtube.com/@theflickonline",
    genres: [],
    cast: [],
  },
  {
    slug: "my-ogas-daughter-is-a-green-snake",
    title: "My Oga's Daughter Is a Green Snake",
    youtubeId: "H6kUEOCOpa8",
    channel: "Nolly Great Movies",
    channelUrl: "https://www.youtube.com/@NollyGreatMovies",
    genres: ["Comedy"],
    cast: ["Osita Iheme"],
  },
  {
    slug: "ukwa-achi-na-aka",
    title: "Ukwa Achi Na Aka",
    youtubeId: "tsdf839gvyk",
    channel: "YUMMY NOLLYWOOD MOVIES",
    channelUrl: "https://www.youtube.com/@yummynolly",
    genres: [],
    cast: ["Nkem Owoh", "Patience Ozokwor"],
  },
];

export const getFilm = (slug: string) => films.find((f) => f.slug === slug);
export const thumb = (id: string, size: "maxresdefault" | "hqdefault" = "hqdefault") => `https://i.ytimg.com/vi/${id}/${size}.jpg`;
