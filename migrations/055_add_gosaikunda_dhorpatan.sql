-- YATRIO V244: publish Gosaikunda and Dhorpatan destination guides.
-- Destination discovery only; no transport or service inventory is implied.
INSERT INTO marketplace_destinations (slug,name,province,tagline,highlights,sort_order) VALUES
('gosaikunda','Gosaikunda','Bagmati','A sacred alpine lake and Ramsar wetland in Langtang National Park','{Gosaikunda Lake,Ramsar wetland,High-altitude trekking}',64),
('dhorpatan','Dhorpatan','Gandaki','A highland valley and gateway to Nepal’s Dhorpatan Hunting Reserve','{Dhorpatan valley,Highland pastures,Protected landscapes}',65)
ON CONFLICT (slug) DO UPDATE SET
  name=EXCLUDED.name,province=EXCLUDED.province,tagline=EXCLUDED.tagline,
  highlights=EXCLUDED.highlights,status='published',sort_order=EXCLUDED.sort_order;

INSERT INTO cities (name,province,country)
SELECT x.name,x.province,'Nepal'
FROM (VALUES ('Gosaikunda','Bagmati'),('Dhorpatan','Gandaki')) AS x(name,province)
WHERE NOT EXISTS (SELECT 1 FROM cities c WHERE lower(c.name)=lower(x.name));