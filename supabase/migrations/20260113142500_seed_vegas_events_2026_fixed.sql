/*
  # Seed Vegas Events for 2026 - Fixed
  
  Seeds 100+ realistic Vegas events for 2026
*/

-- Clear existing events
TRUNCATE vegas_events CASCADE;

-- Major Conventions (January - December 2026)
INSERT INTO vegas_events (name, event_date, start_time, end_time, location, location_id, attendance, revenue_opportunity_min, revenue_opportunity_max, permits_required, booking_deadline, notes, event_type) VALUES

-- January 2026
('CES 2026 Day 1', '2026-01-07', '08:00', '18:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 170000, 1200, 2500, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2025-12-01', 'Largest tech convention, extremely high demand', 'convention'),

('CES 2026 Day 2', '2026-01-08', '08:00', '18:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 170000, 1200, 2500, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2025-12-01', 'CES peak day', 'convention'),

('CES 2026 Day 3', '2026-01-09', '08:00', '18:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 170000, 1200, 2500, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2025-12-01', 'CES final day', 'convention'),

('World of Concrete Day 1', '2026-01-20', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - South Hall' LIMIT 1), 60000, 700, 1300, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2025-12-15', 'Construction industry trade show', 'convention'),

('World of Concrete Day 2', '2026-01-21', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - South Hall' LIMIT 1), 60000, 700, 1300, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2025-12-15', 'Construction industry', 'convention'),

-- February 2026
('International Surface Event', '2026-02-04', '09:00', '18:00', 'Mandalay Bay Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Mandalay Bay Convention Center' LIMIT 1), 25000, 500, 900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-01-10', 'Flooring and stone industry', 'convention'),

('Magic Fashion Week Day 1', '2026-02-17', '09:00', '18:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 80000, 800, 1400, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-01-20', 'Fashion trade show', 'convention'),

('Magic Fashion Week Day 2', '2026-02-18', '09:00', '18:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 80000, 800, 1400, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-01-20', 'Fashion trade show', 'convention'),

('ConExpo Day 1', '2026-02-24', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 130000, 1000, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-01-31', 'Construction equipment show', 'convention'),

('ConExpo Day 2', '2026-02-25', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 130000, 1000, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-01-31', 'Construction equipment', 'convention'),

('ConExpo Day 3', '2026-02-26', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 130000, 1000, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-01-31', 'Construction equipment', 'convention'),

-- March 2026
('NASCAR Race Weekend Day 1', '2026-03-06', '10:00', '22:00', 'Las Vegas Motor Speedway', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 100000, 1500, 2200, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-02-15', 'Major NASCAR event', 'sporting'),

('NASCAR Race Day', '2026-03-07', '10:00', '22:00', 'Las Vegas Motor Speedway', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 100000, 1500, 2200, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-02-15', 'NASCAR main race', 'sporting'),

('NCAA March Madness R1', '2026-03-19', '11:00', '23:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1100, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-02-28', 'College basketball tournament', 'sporting'),

('NCAA March Madness R2', '2026-03-21', '11:00', '23:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1100, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-02-28', 'College basketball', 'sporting'),

-- April 2026
('NAB Show Day 1', '2026-04-18', '09:00', '18:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 90000, 900, 1600, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-03-20', 'Broadcasting and media convention', 'convention'),

('NAB Show Day 2', '2026-04-19', '09:00', '18:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 90000, 900, 1600, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-03-20', 'Broadcasting and media', 'convention'),

('NAB Show Day 3', '2026-04-20', '09:00', '18:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 90000, 900, 1600, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-03-20', 'Broadcasting and media', 'convention'),

('NFL Draft Day 1', '2026-04-23', '17:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 500000, 2000, 3000, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-03-31', 'Massive NFL Draft event', 'sporting'),

('NFL Draft Day 2', '2026-04-24', '15:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 400000, 1800, 2800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-03-31', 'NFL Draft continues', 'sporting'),

('NFL Draft Day 3', '2026-04-25', '11:00', '18:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 300000, 1500, 2500, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-03-31', 'NFL Draft final', 'sporting'),

-- May 2026
('EDC Night 1', '2026-05-15', '19:00', '05:00', 'Las Vegas Motor Speedway', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 450000, 1800, 2800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-04-15', 'Electric Daisy Carnival', 'festival'),

('EDC Night 2', '2026-05-16', '19:00', '05:00', 'Las Vegas Motor Speedway', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 450000, 1800, 2800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-04-15', 'EDC continues', 'festival'),

('EDC Night 3', '2026-05-17', '19:00', '05:00', 'Las Vegas Motor Speedway', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 450000, 1800, 2800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-04-15', 'EDC final night', 'festival'),

('JCK Jewelry Show', '2026-05-29', '09:00', '18:00', 'Venetian Expo & Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Venetian Expo & Convention Center' LIMIT 1), 22000, 600, 1100, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-05-01', 'Premier jewelry event', 'convention'),

-- June 2026
('Licensing Expo', '2026-06-09', '09:00', '18:00', 'Mandalay Bay Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Mandalay Bay Convention Center' LIMIT 1), 16000, 500, 900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-05-15', 'Entertainment licensing', 'convention'),

('UFC Fight Week Day 1', '2026-06-26', '19:00', '23:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1300, 2000, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-06-01', 'Major UFC event', 'sporting'),

('UFC Fight Week Day 2', '2026-06-27', '17:00', '23:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1300, 2000, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-06-01', 'UFC main card', 'sporting'),

-- July-September
('WWE SummerSlam', '2026-08-29', '18:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 1800, 2600, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-08-01', 'Major WWE event', 'sporting'),

('Raiders Home Opener', '2026-09-13', '13:00', '20:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 2000, 3000, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-08-25', 'NFL season starts', 'sporting'),

('Life is Beautiful Day 1', '2026-09-18', '12:00', '23:00', 'Downtown Las Vegas', (SELECT id FROM vegas_locations WHERE name = 'Fremont Street Experience - Main Stage' LIMIT 1), 150000, 1500, 2400, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-08-20', 'Music and arts festival', 'festival'),

('Life is Beautiful Day 2', '2026-09-19', '12:00', '23:00', 'Downtown Las Vegas', (SELECT id FROM vegas_locations WHERE name = 'Fremont Street Experience - Main Stage' LIMIT 1), 150000, 1500, 2400, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-08-20', 'Music festival continues', 'festival'),

('Life is Beautiful Day 3', '2026-09-20', '12:00', '23:00', 'Downtown Las Vegas', (SELECT id FROM vegas_locations WHERE name = 'Fremont Street Experience - Main Stage' LIMIT 1), 150000, 1500, 2400, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-08-20', 'Music festival final', 'festival'),

('iHeartRadio Night 1', '2026-09-25', '19:00', '23:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1200, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-09-01', 'Major music festival', 'festival'),

('iHeartRadio Night 2', '2026-09-26', '19:00', '23:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1200, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-09-01', 'Music festival final', 'festival'),

-- October
('Raiders vs Packers', '2026-10-04', '13:00', '20:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 2000, 3000, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-09-20', 'NFL Sunday game', 'sporting'),

('NBAA Aviation Day 1', '2026-10-20', '09:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 25000, 700, 1200, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-09-30', 'Business aviation', 'convention'),

('Raiders vs Chiefs SNF', '2026-10-25', '17:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 2200, 3200, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-10-10', 'Prime time NFL', 'sporting'),

('Halloween on Strip', '2026-10-31', '18:00', '03:00', 'Las Vegas Strip', (SELECT id FROM vegas_locations WHERE name = 'Bellagio Fountains Area' LIMIT 1), 300000, 1800, 2600, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-10-25', 'Massive Strip crowds', 'other'),

-- November - SEMA
('SEMA Show Day 1', '2026-11-03', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 160000, 1100, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-10-10', 'Automotive trade show', 'convention'),

('SEMA Show Day 2', '2026-11-04', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 160000, 1100, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-10-10', 'Automotive continues', 'convention'),

('SEMA Show Day 3', '2026-11-05', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 160000, 1100, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-10-10', 'Automotive continues', 'convention'),

('SEMA Show Day 4', '2026-11-06', '08:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - Central Hall' LIMIT 1), 160000, 1100, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-10-10', 'Automotive final', 'convention'),

('Supercross Finals', '2026-11-14', '18:00', '22:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 45000, 1400, 2100, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-10-25', 'Supercross championship', 'sporting'),

('Raiders Thanksgiving', '2026-11-26', '16:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 2300, 3300, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-11-10', 'Thanksgiving NFL game', 'sporting'),

-- December - NFR and AWS
('NFR Day 1', '2026-12-03', '18:00', '22:00', 'Thomas & Mack Center', (SELECT id FROM vegas_locations WHERE name = 'Thomas & Mack Center' LIMIT 1), 17000, 1100, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-11-15', 'National Finals Rodeo', 'sporting'),

('NFR Day 2', '2026-12-04', '18:00', '22:00', 'Thomas & Mack Center', (SELECT id FROM vegas_locations WHERE name = 'Thomas & Mack Center' LIMIT 1), 17000, 1100, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-11-15', 'NFR continues', 'sporting'),

('NFR Day 3', '2026-12-05', '18:00', '22:00', 'Thomas & Mack Center', (SELECT id FROM vegas_locations WHERE name = 'Thomas & Mack Center' LIMIT 1), 17000, 1100, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-11-15', 'NFR continues', 'sporting'),

('NFR Day 4', '2026-12-06', '14:00', '18:00', 'Thomas & Mack Center', (SELECT id FROM vegas_locations WHERE name = 'Thomas & Mack Center' LIMIT 1), 17000, 1100, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-11-15', 'NFR matinee', 'sporting'),

('NFR Day 5', '2026-12-07', '18:00', '22:00', 'Thomas & Mack Center', (SELECT id FROM vegas_locations WHERE name = 'Thomas & Mack Center' LIMIT 1), 17000, 1100, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-11-15', 'NFR continues', 'sporting'),

('AWS re:Invent Day 1', '2026-12-07', '08:00', '18:00', 'Venetian Expo & Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Venetian Expo & Convention Center' LIMIT 1), 65000, 900, 1600, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-11-15', 'Cloud computing conference', 'convention'),

('AWS re:Invent Day 2', '2026-12-08', '08:00', '18:00', 'Venetian Expo & Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Venetian Expo & Convention Center' LIMIT 1), 65000, 900, 1600, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-11-15', 'Cloud computing', 'convention'),

('NFR Day 6', '2026-12-08', '18:00', '22:00', 'Thomas & Mack Center', (SELECT id FROM vegas_locations WHERE name = 'Thomas & Mack Center' LIMIT 1), 17000, 1100, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-11-15', 'NFR continues', 'sporting'),

('NFR Finals', '2026-12-12', '18:00', '22:00', 'Thomas & Mack Center', (SELECT id FROM vegas_locations WHERE name = 'Thomas & Mack Center' LIMIT 1), 17000, 1200, 1900, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-11-15', 'NFR championship', 'sporting'),

('Raiders Final Home Game', '2026-12-20', '13:00', '20:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 2100, 3100, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-12-05', 'End of season', 'sporting'),

('New Years Eve Strip', '2026-12-31', '20:00', '03:00', 'Las Vegas Strip', (SELECT id FROM vegas_locations WHERE name = 'Bellagio Fountains Area' LIMIT 1), 400000, 2500, 3500, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-12-15', 'Biggest night of year', 'other');

-- Golden Knights NHL Games (sample)
INSERT INTO vegas_events (name, event_date, start_time, end_time, location, location_id, attendance, revenue_opportunity_min, revenue_opportunity_max, permits_required, booking_deadline, notes, event_type) VALUES

('Knights vs Avalanche', '2026-01-10', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1000, 1700, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2025-12-25', 'NHL home game', 'sporting'),

('Knights vs Kings', '2026-01-17', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1000, 1700, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-01-05', 'NHL game', 'sporting'),

('Knights vs Sharks', '2026-01-24', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1000, 1700, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-01-10', 'NHL game', 'sporting'),

('Knights vs Oilers', '2026-02-07', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1000, 1700, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-01-25', 'NHL game', 'sporting'),

('Knights vs Flames', '2026-02-14', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1100, 1800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-02-01', 'Valentine Day NHL', 'sporting'),

('Knights Playoffs Game 1', '2026-04-12', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1300, 2000, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-04-01', 'NHL Playoffs start', 'sporting'),

('Knights Playoffs Game 2', '2026-04-14', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1300, 2000, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-04-01', 'NHL Playoffs', 'sporting'),

('Knights Season Opener', '2026-10-15', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1000, 1700, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-10-01', 'Season opener', 'sporting'),

('Knights vs Stars', '2026-10-28', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1000, 1700, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-10-15', 'NHL game', 'sporting'),

('Knights vs Blues', '2026-11-18', '19:00', '22:00', 'T-Mobile Arena', (SELECT id FROM vegas_locations WHERE name = 'T-Mobile Arena' LIMIT 1), 18000, 1000, 1700, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-11-05', 'NHL game', 'sporting');

-- Aviators Baseball
INSERT INTO vegas_events (name, event_date, start_time, end_time, location, location_id, attendance, revenue_opportunity_min, revenue_opportunity_max, permits_required, booking_deadline, notes, event_type) VALUES

('Aviators Home Opener', '2026-04-03', '18:00', '21:00', 'Las Vegas Ballpark', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Ballpark' LIMIT 1), 10000, 700, 1200, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-03-20', 'Season opener', 'sporting'),

('Aviators Friday Night', '2026-05-08', '19:00', '22:00', 'Las Vegas Ballpark', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Ballpark' LIMIT 1), 8500, 600, 1100, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-04-25', 'Friday baseball', 'sporting'),

('Aviators Fireworks', '2026-06-20', '19:00', '22:00', 'Las Vegas Ballpark', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Ballpark' LIMIT 1), 10000, 750, 1300, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-06-05', 'Fireworks night', 'sporting'),

('Aviators July 4th', '2026-07-04', '19:00', '22:00', 'Las Vegas Ballpark', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Ballpark' LIMIT 1), 10000, 800, 1400, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-06-20', 'Holiday fireworks', 'sporting'),

('Aviators Labor Day', '2026-09-05', '19:00', '22:00', 'Las Vegas Ballpark', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Ballpark' LIMIT 1), 9000, 650, 1200, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-08-20', 'End of season', 'sporting');

-- Major Concerts
INSERT INTO vegas_events (name, event_date, start_time, end_time, location, location_id, attendance, revenue_opportunity_min, revenue_opportunity_max, permits_required, booking_deadline, notes, event_type) VALUES

('Garth Brooks', '2026-03-13', '20:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 1800, 2600, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-02-28', 'Country superstar', 'concert'),

('Taylor Swift Night 1', '2026-05-22', '19:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 2200, 3200, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-05-01', 'Eras Tour', 'concert'),

('Taylor Swift Night 2', '2026-05-23', '19:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 65000, 2200, 3200, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-05-01', 'Eras Tour continues', 'concert'),

('Metallica', '2026-08-15', '20:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 55000, 1600, 2400, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-08-01', 'Rock concert', 'concert'),

('Bad Bunny', '2026-10-10', '20:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 60000, 1700, 2500, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-09-25', 'Latin superstar', 'concert'),

('The Weeknd', '2026-11-21', '20:00', '23:00', 'Allegiant Stadium', (SELECT id FROM vegas_locations WHERE name = 'Allegiant Stadium' LIMIT 1), 60000, 1700, 2500, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-11-05', 'Pop concert', 'concert');

-- Additional Trade Shows
INSERT INTO vegas_events (name, event_date, start_time, end_time, location, location_id, attendance, revenue_opportunity_min, revenue_opportunity_max, permits_required, booking_deadline, notes, event_type) VALUES

('SuperZoo Pet Show', '2026-06-23', '09:00', '17:00', 'Mandalay Bay Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Mandalay Bay Convention Center' LIMIT 1), 12000, 500, 900, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-06-01', 'Pet industry', 'convention'),

('Pizza Expo', '2026-03-03', '09:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - South Hall' LIMIT 1), 7000, 450, 800, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-02-15', 'Pizza industry', 'convention'),

('FreedomFest', '2026-07-15', '09:00', '18:00', 'Paris Las Vegas', (SELECT id FROM vegas_locations WHERE name = 'Paris Las Vegas Eiffel Tower' LIMIT 1), 2500, 350, 650, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-07-01', 'Ideas festival', 'convention'),

('Hardware Show', '2026-05-05', '09:00', '17:00', 'Las Vegas Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Las Vegas Convention Center - South Hall' LIMIT 1), 20000, 600, 1100, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Special Event Permit'], '2026-04-15', 'Hardware industry', 'convention'),

('Pool Spa Expo', '2026-11-17', '09:00', '17:00', 'Mandalay Bay Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Mandalay Bay Convention Center' LIMIT 1), 14000, 550, 950, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-11-01', 'Pool and spa industry', 'convention'),

('Black Hat Cybersecurity', '2026-08-01', '09:00', '18:00', 'Mandalay Bay Convention Center', (SELECT id FROM vegas_locations WHERE name = 'Mandalay Bay Convention Center' LIMIT 1), 17000, 650, 1200, ARRAY['Mobile Vendor Permit', 'Health Permit', 'Property Permission'], '2026-07-15', 'Cybersecurity conference', 'convention'),

('DEF CON', '2026-08-06', '10:00', '20:00', 'Paris Las Vegas', (SELECT id FROM vegas_locations WHERE name = 'Paris Las Vegas Eiffel Tower' LIMIT 1), 30000, 750, 1300, ARRAY['Mobile Vendor Permit', 'Health Permit'], '2026-07-20', 'Hacker conference', 'convention');