-- YATRIO V248: publish Bhairav Kunda as a destination guide.
-- Discovery-only record; no live transport or inventory is implied.
INSERT INTO marketplace_destinations (slug,name,province,tagline,highlights,sort_order) VALUES
('bhairavkunda','Bhairav Kunda','Bagmati','A sacred high-altitude glacial lake in Bhotekoshi, Sindhupalchok, near the Nepal–Tibet border','{Sacred alpine lake,High-altitude trekking,Tamang and Sherpa culture}',66)
ON CONFLICT (slug) DO UPDATE SET
  name=EXCLUDED.name,province=EXCLUDED.province,tagline=EXCLUDED.tagline,
  highlights=EXCLUDED.highlights,status='published',sort_order=EXCLUDED.sort_order;

INSERT INTO cities (name,province,country)
SELECT 'Bhairav Kunda','Bagmati','Nepal'
WHERE NOT EXISTS (SELECT 1 FROM cities WHERE lower(name)=lower('Bhairav Kunda'));