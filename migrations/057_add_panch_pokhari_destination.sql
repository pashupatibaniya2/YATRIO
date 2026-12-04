-- YATRIO V249: publish Panch Pokhari as a destination guide.
-- Destination discovery only; no transport service or inventory is implied.
INSERT INTO marketplace_destinations (slug,name,province,tagline,highlights,sort_order) VALUES
('panch-pokhari','Panch Pokhari','Bagmati','A sacred cluster of five alpine lakes beneath Jugal Himal in Sindhupalchok','{Five sacred alpine lakes,Janai Purnima pilgrimage,High-altitude trekking}',67)
ON CONFLICT (slug) DO UPDATE SET
  name=EXCLUDED.name,province=EXCLUDED.province,tagline=EXCLUDED.tagline,
  highlights=EXCLUDED.highlights,status='published',sort_order=EXCLUDED.sort_order;

INSERT INTO cities (name,province,country)
SELECT 'Panch Pokhari','Bagmati','Nepal'
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE lower(name)=lower('Panch Pokhari'));