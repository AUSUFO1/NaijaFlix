-- First real films (checked embeddable on 2026-12-08). Cast, running time and story from the upload page of each channel.
INSERT INTO movies (slug, title, minutes, description, youtube_id, channel_name, channel_url, featured) VALUES
 ('cross-and-die', 'Cross and Die', 76, 'Aki and Pawpaw play two stubborn brothers whose endless fighting turns their home and their village upside down.', 'R7uHPy_HtuQ', 'PureNolly Premium TV', 'https://www.youtube.com/@purenollypremiumtv', 1),
 ('okwu-na-uka', 'Okwu Na Uka', 70, 'Two troublesome children, Aki and Pawpaw, make it their mission to ruin their father''s peace with one prank after another.', 'SgoyaIerG_M', 'THE FLICK ONLINE', 'https://www.youtube.com/@theflickonline', 1),
 ('my-ogas-daughter-is-a-green-snake', 'My Oga''s Daughter Is a Green Snake', 96, 'Pawpaw and his boss''s daughter go head to head in a battle of tricks. Only one of them can win.', 'H6kUEOCOpa8', 'Nolly Great Movies', 'https://www.youtube.com/@NollyGreatMovies', 1),
 ('ukwa-achi-na-aka', 'Ukwa Achi Na Aka', 217, 'After his brother dies, Ukwa leaves the city and goes back to the village, and trouble follows him everywhere he goes.', 'tsdf839gvyk', 'YUMMY NOLLYWOOD MOVIES', 'https://www.youtube.com/@yummynolly', 1);

INSERT INTO actors (name, slug) VALUES
 ('Osita Iheme','osita-iheme'), ('Chinedu Ikedieze','chinedu-ikedieze'), ('Rita Edochie','rita-edochie'),
 ('Nkem Owoh','nkem-owoh'), ('Sam Loco Efe','sam-loco-efe'), ('Amaechi Muonagor','amaechi-muonagor'), ('Patience Ozokwor','patience-ozokwor');

INSERT INTO genres (name) VALUES ('Comedy'), ('Drama'), ('Family'), ('Romance'), ('Action');

INSERT INTO movie_actors (movie_id, actor_id, position) VALUES
 ((SELECT id FROM movies WHERE slug='cross-and-die'), (SELECT id FROM actors WHERE slug='osita-iheme'), 0),
 ((SELECT id FROM movies WHERE slug='cross-and-die'), (SELECT id FROM actors WHERE slug='chinedu-ikedieze'), 1),
 ((SELECT id FROM movies WHERE slug='cross-and-die'), (SELECT id FROM actors WHERE slug='rita-edochie'), 2),
 ((SELECT id FROM movies WHERE slug='okwu-na-uka'), (SELECT id FROM actors WHERE slug='osita-iheme'), 0),
 ((SELECT id FROM movies WHERE slug='okwu-na-uka'), (SELECT id FROM actors WHERE slug='chinedu-ikedieze'), 1),
 ((SELECT id FROM movies WHERE slug='my-ogas-daughter-is-a-green-snake'), (SELECT id FROM actors WHERE slug='osita-iheme'), 0),
 ((SELECT id FROM movies WHERE slug='ukwa-achi-na-aka'), (SELECT id FROM actors WHERE slug='nkem-owoh'), 0),
 ((SELECT id FROM movies WHERE slug='ukwa-achi-na-aka'), (SELECT id FROM actors WHERE slug='sam-loco-efe'), 1),
 ((SELECT id FROM movies WHERE slug='ukwa-achi-na-aka'), (SELECT id FROM actors WHERE slug='amaechi-muonagor'), 2),
 ((SELECT id FROM movies WHERE slug='ukwa-achi-na-aka'), (SELECT id FROM actors WHERE slug='patience-ozokwor'), 3);

INSERT INTO movie_genres (movie_id, genre_id) VALUES
 ((SELECT id FROM movies WHERE slug='cross-and-die'), (SELECT id FROM genres WHERE name='Comedy')),
 ((SELECT id FROM movies WHERE slug='cross-and-die'), (SELECT id FROM genres WHERE name='Family')),
 ((SELECT id FROM movies WHERE slug='okwu-na-uka'), (SELECT id FROM genres WHERE name='Comedy')),
 ((SELECT id FROM movies WHERE slug='okwu-na-uka'), (SELECT id FROM genres WHERE name='Family')),
 ((SELECT id FROM movies WHERE slug='my-ogas-daughter-is-a-green-snake'), (SELECT id FROM genres WHERE name='Comedy')),
 ((SELECT id FROM movies WHERE slug='ukwa-achi-na-aka'), (SELECT id FROM genres WHERE name='Comedy')),
 ((SELECT id FROM movies WHERE slug='ukwa-achi-na-aka'), (SELECT id FROM genres WHERE name='Drama'));
