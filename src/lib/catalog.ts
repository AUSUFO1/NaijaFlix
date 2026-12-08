// Temporary catalog until D1 is connected (ADR 0003). Real YouTube uploads, all checked as embeddable.
// Cast, running time and story come from each channel's own upload details; stories are short summaries in our words.
// Release year stays empty until checked (TMDB or the rights holder): the upload date is not the release year.
export type Film = {
  slug: string;
  title: string;
  youtubeId: string;
  channel: string;
  channelUrl: string;
  year?: number;
  minutes?: number;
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
    minutes: 76,
    genres: ["Comedy", "Family"],
    cast: ["Osita Iheme", "Chinedu Ikedieze", "Rita Edochie"],
    description: "Aki and Pawpaw play two stubborn brothers whose endless fighting turns their home and their village upside down.",
  },
  {
    slug: "okwu-na-uka",
    title: "Okwu Na Uka",
    youtubeId: "SgoyaIerG_M",
    channel: "THE FLICK ONLINE",
    channelUrl: "https://www.youtube.com/@theflickonline",
    minutes: 70,
    genres: ["Comedy", "Family"],
    cast: ["Osita Iheme", "Chinedu Ikedieze"],
    description: "Two troublesome children, Aki and Pawpaw, make it their mission to ruin their father's peace with one prank after another.",
  },
  {
    slug: "my-ogas-daughter-is-a-green-snake",
    title: "My Oga's Daughter Is a Green Snake",
    youtubeId: "H6kUEOCOpa8",
    channel: "Nolly Great Movies",
    channelUrl: "https://www.youtube.com/@NollyGreatMovies",
    minutes: 96,
    genres: ["Comedy"],
    cast: ["Osita Iheme"],
    description: "Pawpaw and his boss's daughter go head to head in a battle of tricks. Only one of them can win.",
  },
  {
    slug: "ukwa-achi-na-aka",
    title: "Ukwa Achi Na Aka",
    youtubeId: "tsdf839gvyk",
    channel: "YUMMY NOLLYWOOD MOVIES",
    channelUrl: "https://www.youtube.com/@yummynolly",
    minutes: 217,
    genres: ["Comedy", "Drama"],
    cast: ["Nkem Owoh", "Sam Loco Efe", "Amaechi Muonagor", "Patience Ozokwor"],
    description: "After his brother dies, Ukwa leaves the city and goes back to the village, and trouble follows him everywhere he goes.",
  },
];

export const getFilm = (slug: string) => films.find((f) => f.slug === slug);
export const thumb = (id: string, size: "maxresdefault" | "hqdefault" = "hqdefault") => `https://i.ytimg.com/vi/${id}/${size}.jpg`;
export const runtime = (m?: number) => (m ? (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`) : undefined);
