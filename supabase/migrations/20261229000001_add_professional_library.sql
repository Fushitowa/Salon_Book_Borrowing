alter table public.books
add column if not exists cover_url text;

create unique index if not exists books_title_unique on public.books (title);

update public.books
set
  title = 'One Piece, Vol. 1',
  author = 'Eiichiro Oda',
  category = 'Anime',
  available = true,
  cover_url = 'https://covers.openlibrary.org/b/isbn/9781569319017-L.jpg'
where title = 'The Silent Horizon';

update public.books
set
  title = 'Naruto, Vol. 1',
  author = 'Masashi Kishimoto',
  category = 'Anime',
  available = true,
  cover_url = 'https://covers.openlibrary.org/b/isbn/9781569319000-L.jpg'
where title = 'A Tale of Two Shadows';

update public.books
set
  title = 'Attack on Titan, Vol. 1',
  author = 'Hajime Isayama',
  category = 'Anime',
  available = true,
  cover_url = 'https://covers.openlibrary.org/b/isbn/9781612620244-L.jpg'
where title = 'The Last Lighthouse';

update public.books
set
  title = 'Death Note, Vol. 1',
  author = 'Tsugumi Ohba & Takeshi Obata',
  category = 'Anime',
  available = true,
  cover_url = 'https://covers.openlibrary.org/b/isbn/9781421501680-L.jpg'
where title = 'Code of the Wild';

update public.books
set
  title = 'Demon Slayer, Vol. 1',
  author = 'Koyoharu Gotouge',
  category = 'Anime',
  available = true,
  cover_url = 'https://covers.openlibrary.org/b/isbn/9781974700523-L.jpg'
where title = 'Whispers in the Attic';

update public.books
set
  title = 'Fullmetal Alchemist, Vol. 1',
  author = 'Hiromu Arakawa',
  category = 'Anime',
  available = true,
  cover_url = 'https://covers.openlibrary.org/b/isbn/9781591169208-L.jpg'
where title = 'The Forgotten Kingdom';

update public.books
set
  title = 'Inuyasha, Vol. 1',
  author = 'Rumiko Takahashi',
  category = 'Anime',
  available = true,
  cover_url = 'https://covers.openlibrary.org/b/isbn/9781569319475-L.jpg'
where title = 'Small Steps, Big Dreams';

update public.books
set
  title = 'Sailor Moon, Vol. 1',
  author = 'Naoko Takeuchi',
  category = 'Anime',
  available = true,
  cover_url = 'https://covers.openlibrary.org/b/isbn/9781935429746-L.jpg'
where title = 'The Curious Moon';

insert into public.books (title, author, category, available, cover_url)
values
  ('Dragon Ball, Vol. 1', 'Akira Toriyama', 'Anime', true, 'https://covers.openlibrary.org/b/isbn/9781569319208-L.jpg'),
  ('Bleach, Vol. 1', 'Tite Kubo', 'Anime', true, 'https://covers.openlibrary.org/b/isbn/9781591164418-L.jpg'),
  ('Berserk, Vol. 1', 'Kentaro Miura', 'Manga', true, 'https://covers.openlibrary.org/b/isbn/9781593070205-L.jpg'),
  ('Vagabond, Vol. 1', 'Takehiko Inoue', 'Manga', true, 'https://covers.openlibrary.org/b/isbn/9781421520544-L.jpg'),
  ('Batman: Year One', 'Frank Miller & David Mazzucchelli', 'Comics', true, 'https://covers.openlibrary.org/b/isbn/9781401207526-L.jpg'),
  ('Watchmen', 'Alan Moore & Dave Gibbons', 'Comics', true, 'https://covers.openlibrary.org/b/isbn/9780930289232-L.jpg'),
  ('Maus I: My Father Bleeds History', 'Art Spiegelman', 'Graphic Novel', true, 'https://covers.openlibrary.org/b/isbn/9780394747231-L.jpg'),
  ('Persepolis: The Story of a Childhood', 'Marjane Satrapi', 'Graphic Novel', true, 'https://covers.openlibrary.org/b/isbn/9780375714573-L.jpg'),
  ('The Sandman: Preludes & Nocturnes', 'Neil Gaiman & Sam Kieth', 'Comics', true, 'https://covers.openlibrary.org/b/isbn/9781563892271-L.jpg'),
  ('The Walking Dead: Book One', 'Robert Kirkman', 'Comics', true, 'https://covers.openlibrary.org/b/isbn/9781582406190-L.jpg'),
  ('Akira, Vol. 1', 'Katsuhiro Otomo', 'Manga', true, 'https://covers.openlibrary.org/b/isbn/9781935429005-L.jpg'),
  ('D.Gray-Man, Vol. 1', 'Katsura Hoshino', 'Manga', true, 'https://covers.openlibrary.org/b/isbn/9781421506234-L.jpg')
on conflict (title) do update set
  author = excluded.author,
  category = excluded.category,
  available = excluded.available,
  cover_url = excluded.cover_url;
