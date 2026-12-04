-- YATRIO V243: add two verified Nepal destination guides.
-- These records describe destinations only; they do not imply bookable transport or live inventory.
INSERT INTO marketplace_destinations (slug,name,province,tagline,highlights,sort_order) VALUES
('sindhuli-gadhi','Sindhuli Gadhi','Bagmati','A historic hill fort beside the BP Highway, known for its role in Nepal’s unification','{Historic fort,War memorial,Local history}',62),
('jugal-himal','Jugal Himal','Bagmati','A high Himalayan trekking region in Sindhupalchok with a remote base-camp route','{Jugal Himal Base Camp,Tembathang,High-altitude trekking}',63)
ON CONFLICT (slug) DO UPDATE SET
  name=EXCLUDED.name,province=EXCLUDED.province,tagline=EXCLUDED.tagline,
  highlights=EXCLUDED.highlights,status='published',sort_order=EXCLUDED.sort_order;

INSERT INTO cities (name,province,country)
SELECT x.name,x.province,'Nepal'
FROM (VALUES ('Sindhuli Gadhi','Bagmati'),('Jugal Himal','Bagmati')) AS x(name,province)
WHERE NOT EXISTS (SELECT 1 FROM cities c WHERE lower(c.name)=lower(x.name));